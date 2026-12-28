interface CartSummarySectionProps {
    subTotal: number;
    effectiveDiscountPercent: number;
    discountAmount: number;
    serviceChargeEnabled: boolean;
    serviceChargeRate: number;
    serviceChargeAmount: number;
    taxEnabled: boolean;
    taxName: string;
    taxRate: number;
    taxAmount: number;
    roundingAmount: number;
    grandTotal: number;
}

export function CartSummarySection({
    subTotal,
    effectiveDiscountPercent,
    discountAmount,
    serviceChargeEnabled,
    serviceChargeRate,
    serviceChargeAmount,
    taxEnabled,
    taxName,
    taxRate,
    taxAmount,
    roundingAmount,
    grandTotal,
}: CartSummarySectionProps) {
    return (
        <div className="space-y-2">
            {/* 1. SUBTOTAL */}
            <div className="flex justify-between items-baseline">
                <span className="text-sm text-muted-foreground">
                    Total Harga
                </span>
                <span className="text-sm font-semibold tabular-nums">
                    Rp {subTotal.toLocaleString("id-ID")}
                </span>
            </div>

            {/* 2. DISKON (Tampil jika ada potongan) */}
            {discountAmount > 0 && (
                <div className="flex justify-between items-baseline text-teal-500">
                    <span className="text-sm text-muted-foreground">
                        Diskon ({effectiveDiscountPercent}%)
                    </span>
                    <span className="text-sm font-semibold tabular-nums">
                        - Rp {discountAmount.toLocaleString("id-ID")}
                    </span>
                </div>
            )}

            {/* 3. SERVICE CHARGE (Tampil jika aktif di pengaturan toko) */}
            {serviceChargeEnabled && serviceChargeRate > 0 && (
                <div className="flex justify-between items-baseline text-pink-600">
                    <span className="text-sm text-muted-foreground">
                        Service Charge ({serviceChargeRate}%)
                    </span>
                    <span className="text-sm font-semibold tabular-nums">
                        + Rp {serviceChargeAmount.toLocaleString("id-ID")}
                    </span>
                </div>
            )}

            {/* 4. PAJAK (Tampil jika aktif di pengaturan toko) */}
            {taxEnabled && taxRate > 0 && (
                <div className="flex justify-between items-baseline text-pink-600">
                    <span className="text-sm text-muted-foreground">
                        {taxName} ({taxRate}%)
                    </span>
                    <span className="text-sm font-semibold tabular-nums">
                        + Rp {taxAmount.toLocaleString("id-ID")}
                    </span>
                </div>
            )}

            {/* 5. PEMBULATAN (Tampil hanya jika ada selisih pembulatan) */}
            {roundingAmount !== 0 && (
                <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">
                        Pembulatan
                    </span>
                    <span className="text-sm font-medium tabular-nums">
                        {roundingAmount > 0 ? "+" : "-"} Rp{" "}
                        {Math.abs(roundingAmount).toLocaleString("id-ID")}
                    </span>
                </div>
            )}

            {/* 6. TOTAL TAGIHAN AKHIR */}
            <div className="flex justify-between items-baseline pt-2 border-t">
                <span className="text-sm font-medium text-muted-foreground">
                    Total Tagihan
                </span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    Rp {grandTotal.toLocaleString("id-ID")}
                </span>
            </div>
        </div>
    );
}
