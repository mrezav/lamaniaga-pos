export type RoundingMode =
    | "none"
    | "nearest_100"
    | "nearest_500"
    | "nearest_1000";

export interface CalculateTotalsInput {
    subTotal: number;
    discountPercent?: number;
    allowManualDiscount?: boolean;
    maxDiscountPercent?: number;
    taxEnabled?: boolean;
    taxRate?: number;
    serviceChargeEnabled?: boolean;
    serviceChargeRate?: number;
    roundingMode?: RoundingMode | string;
}

export interface CalculateTotalsResult {
    subTotal: number;
    effectiveDiscountPercent: number;
    discountAmount: number;
    netSubTotal: number;
    serviceChargeAmount: number;
    taxAmount: number;
    roundingAmount: number;
    grandTotal: number;
}

/**
 * Helper pembulatan ke kelipatan terdekat (nearest)
 */
function applyRounding(
    amount: number,
    mode: RoundingMode | string,
): { roundedTotal: number; roundingAmount: number } {
    if (amount <= 0 || mode === "none") {
        return { roundedTotal: amount, roundingAmount: 0 };
    }

    const incrementMap: Record<string, number> = {
        nearest_100: 100,
        nearest_500: 500,
        nearest_1000: 1000,
    };

    const increment = incrementMap[mode];
    if (!increment) {
        return { roundedTotal: amount, roundingAmount: 0 };
    }

    const roundedTotal = Math.round(amount / increment) * increment;
    const roundingAmount = roundedTotal - amount;

    return { roundedTotal, roundingAmount };
}

/**
 * Kalkulator utama transaksi POS (Client & Server)
 * Rumus:
 * 1. Diskon dihitung dari subTotal
 * 2. Service Charge & Pajak dihitung dari netSubTotal (setelah diskon)
 * 3. Pembulatan diterapkan paling akhir pada grandTotal
 */
export function calculateTotals({
    subTotal,
    discountPercent = 0,
    allowManualDiscount = false,
    maxDiscountPercent = 100,
    taxEnabled = false,
    taxRate = 0,
    serviceChargeEnabled = false,
    serviceChargeRate = 0,
    roundingMode = "none",
}: CalculateTotalsInput): CalculateTotalsResult {
    const safeSubTotal = Math.max(0, Math.round(subTotal));

    // 1. Hitung Diskon Efektif
    const clampedPercent = Math.max(
        0,
        Math.min(discountPercent, maxDiscountPercent),
    );
    const effectiveDiscountPercent = allowManualDiscount ? clampedPercent : 0;

    const discountAmount =
        effectiveDiscountPercent > 0 && safeSubTotal > 0
            ? Math.round((safeSubTotal * effectiveDiscountPercent) / 100)
            : 0;

    // 2. Penjualan Bersih (Net Sales)
    const netSubTotal = Math.max(0, safeSubTotal - discountAmount);

    // 3. Service Charge (dari netSubTotal)
    const serviceChargeAmount =
        serviceChargeEnabled && serviceChargeRate > 0 && netSubTotal > 0
            ? Math.round(netSubTotal * (serviceChargeRate / 100))
            : 0;

    // 4. Pajak (dari netSubTotal)
    const taxAmount =
        taxEnabled && taxRate > 0 && netSubTotal > 0
            ? Math.round(netSubTotal * (taxRate / 100))
            : 0;

    // 5. Pembulatan Akhir
    const rawGrandTotal = netSubTotal + serviceChargeAmount + taxAmount;
    const { roundedTotal: grandTotal, roundingAmount } = applyRounding(
        rawGrandTotal,
        roundingMode,
    );

    return {
        subTotal: safeSubTotal,
        effectiveDiscountPercent,
        discountAmount,
        netSubTotal,
        serviceChargeAmount,
        taxAmount,
        roundingAmount,
        grandTotal,
    };
}

export function normalizeRate(value: unknown): number {
    const num = Number(value);
    if (!Number.isFinite(num)) return 0;
    return Math.min(100, Math.max(0, num));
}
