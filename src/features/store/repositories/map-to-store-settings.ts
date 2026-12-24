// src/features/store/repositories/store-settings.ts (atau di dalam mapper/utils fitur store)
import type { StoreRow } from "@/db/schema/stores";
import type {
    InvoiceResetPeriod,
    StoreAndSettings,
    StoreSettings,
} from "../types/store-settings";
import { StoreSettingsRow } from "@/db/schema";
import { StoreTimezone } from "@/types";
import { RoundingMode } from "@/utils/calculation";

// 1. Mapper murni khusus StoreSettings (bisa dipakai di upsert Tab 1, Tab 2, maupun Tab 3)
export function mapToStoreSettings(
    storeId: string,
    settingsRow?: StoreSettingsRow | null,
): StoreSettings {
    return {
        id: settingsRow?.id ?? null,
        storeId,
        timezone: (settingsRow?.timezone as StoreTimezone) ?? "Asia/Jakarta",
        currencyCode: settingsRow?.currencyCode ?? "IDR",

        // Tab 2: Pajak & Invoice
        taxEnabled: settingsRow?.taxEnabled ?? false,
        taxName: settingsRow?.taxName ?? "PPN",
        taxRate:
            settingsRow?.taxRate !== undefined && settingsRow?.taxRate !== null
                ? Number(settingsRow.taxRate)
                : 11,
        // taxInclusive: settingsRow?.taxInclusive ?? false,
        serviceChargeEnabled: settingsRow?.serviceChargeEnabled ?? false,
        serviceChargeRate:
            settingsRow?.serviceChargeRate !== undefined &&
            settingsRow?.serviceChargeRate !== null
                ? Number(settingsRow.serviceChargeRate)
                : 0,
        roundingMode: (settingsRow?.roundingMode as RoundingMode) ?? "none",
        invoicePrefix: settingsRow?.invoicePrefix ?? "INV",
        invoiceResetPeriod:
            (settingsRow?.invoiceResetPeriod as InvoiceResetPeriod) ??
            "monthly",
        invoicePaddingDigits: settingsRow?.invoicePaddingDigits ?? 4,
        receiptHeader: settingsRow?.receiptHeader ?? "",
        receiptFooter:
            settingsRow?.receiptFooter ?? "Terima kasih telah berbelanja!",
        autoPrintReceipt: settingsRow?.autoPrintReceipt ?? true,

        // Tab 3: Kasir & Keranjang
        allowNegativeStock: settingsRow?.allowNegativeStock ?? false,
        lowStockThreshold:
            settingsRow?.lowStockThreshold !== undefined &&
            settingsRow?.lowStockThreshold !== null
                ? Number(settingsRow.lowStockThreshold)
                : 0,
        allowManualDiscount: settingsRow?.allowManualDiscount ?? true,
        maxDiscountPercent:
            settingsRow?.maxDiscountPercent !== undefined &&
            settingsRow?.maxDiscountPercent !== null
                ? Number(settingsRow.maxDiscountPercent)
                : 100,
        allowCustomPrice: settingsRow?.allowCustomPrice ?? false,
        requireCustomerForOrder: settingsRow?.requireCustomerForOrder ?? false,
        allowVoidOrRefundByCashier:
            settingsRow?.allowVoidOrRefundByCashier ?? false,
    };
}

// 2. Mapper gabungan untuk halaman Settings utama (memanggil mapToStoreSettings di dalamnya)
export function mapToStoreSettingsBundle(
    storeRow: StoreRow,
    settingsRow?: StoreSettingsRow | null,
): StoreAndSettings {
    return {
        store: {
            id: storeRow.id,
            name: storeRow.name,
            slug: storeRow.slug,
            address: storeRow.address ?? "",
            phoneNumber: storeRow.phoneNumber ?? "",
            logoUrl: storeRow.logoUrl ?? "",
            bannerUrl: storeRow.bannerUrl ?? "",
            joinCode: storeRow.joinCode ?? "",
            isActive: storeRow.isActive,
        },
        settings: mapToStoreSettings(storeRow.id, settingsRow),
    };
}
