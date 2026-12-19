// src/features/store/repositories/store-settings.ts (atau di dalam mapper/utils fitur store)
import type { StoreRow } from "@/db/schema/stores";
import type {
    InvoiceResetPeriod,
    RoundingMode,
    StoreAndSettings,
} from "../types/store-settings";
import { StoreSettingsRow } from "@/db/schema";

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
        settings: {
            id: settingsRow?.id ?? null,
            storeId: storeRow.id,
            timezone: settingsRow?.timezone ?? "Asia/Jakarta",
            currencyCode: settingsRow?.currencyCode ?? "IDR",

            // Tab 2: Pajak & Invoice
            taxEnabled: settingsRow?.taxEnabled ?? false,
            taxName: settingsRow?.taxName ?? "PPN",
            taxRate: settingsRow?.taxRate ? Number(settingsRow.taxRate) : 11,
            taxInclusive: settingsRow?.taxInclusive ?? false,
            serviceChargeEnabled: settingsRow?.serviceChargeEnabled ?? false,
            serviceChargeRate: settingsRow?.serviceChargeRate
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
            allowManualDiscount: settingsRow?.allowManualDiscount ?? true,
            maxDiscountPercent: settingsRow?.maxDiscountPercent
                ? Number(settingsRow.maxDiscountPercent)
                : 100,
            allowCustomPrice: settingsRow?.allowCustomPrice ?? false,
            requireCustomerForOrder:
                settingsRow?.requireCustomerForOrder ?? false,
            allowVoidOrRefundByCashier:
                settingsRow?.allowVoidOrRefundByCashier ?? false,
        },
    };
}
