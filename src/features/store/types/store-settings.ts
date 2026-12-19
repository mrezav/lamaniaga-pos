import { storeSettings } from "@/db/schema";
import { InferSelectModel } from "drizzle-orm";

export type RoundingMode =
    | "none"
    | "nearest_100"
    | "nearest_500"
    | "nearest_1000";

export type InvoiceResetPeriod = "never" | "daily" | "monthly" | "yearly";

export type StoreTimezone =
    | "Asia/Jakarta"
    | "Asia/Makassar"
    | "Asia/Jayapura"
    | (string & {});

export interface StoreInfo {
    id: string;
    name: string;
    slug: string;
    address: string; // Di-map dari DB: row.address ?? ""
    phoneNumber: string; // Di-map dari DB: row.phoneNumber ?? ""
    logoUrl: string; // Di-map dari DB: row.logoUrl ?? ""
    bannerUrl: string; // Di-map dari DB: row.bannerUrl ?? ""
    isActive: boolean;
    joinCode: string;
}

export interface StoreSettings {
    id: string | null; // null jika baris store_settings belum pernah dibuat di DB
    storeId: string;
    timezone: StoreTimezone;
    currencyCode: string;

    // Tab 2: Pajak & Invoice
    taxEnabled: boolean;
    taxName: string;
    taxRate: number; // Di-map dari DB: Number(row.taxRate ?? 11)
    taxInclusive: boolean;
    serviceChargeEnabled: boolean;
    serviceChargeRate: number; // Di-map dari DB: Number(row.serviceChargeRate ?? 0)
    roundingMode: RoundingMode;
    invoicePrefix: string;
    invoiceResetPeriod: InvoiceResetPeriod;
    invoicePaddingDigits: number;
    receiptHeader: string; // Di-map dari DB: row.receiptHeader ?? ""
    receiptFooter: string; // Di-map dari DB: row.receiptFooter ?? "Terima kasih telah berbelanja!"
    autoPrintReceipt: boolean;

    // Tab 3: Kasir & Keranjang
    allowNegativeStock: boolean;
    allowManualDiscount: boolean;
    maxDiscountPercent: number; // Di-map dari DB: Number(row.maxDiscountPercent ?? 100)
    allowCustomPrice: boolean;
    requireCustomerForOrder: boolean;
    allowVoidOrRefundByCashier: boolean;
}

export interface StoreAndSettings {
    store: StoreInfo;
    settings: StoreSettings;
}

/**
 * Menghasilkan objek StoreSettings default (berguna untuk fallback UI atau initial state)
 */
export function getDefaultStoreSettings(storeId: string): StoreSettings {
    return {
        id: null,
        storeId,
        timezone: "Asia/Jakarta",
        currencyCode: "IDR",

        // Tab 2: Pajak & Invoice
        taxEnabled: false,
        taxName: "PPN",
        taxRate: 11,
        taxInclusive: false,
        serviceChargeEnabled: false,
        serviceChargeRate: 0,
        roundingMode: "none",
        invoicePrefix: "INV",
        invoiceResetPeriod: "monthly",
        invoicePaddingDigits: 4,
        receiptHeader: "",
        receiptFooter: "Terima kasih telah berbelanja!",
        autoPrintReceipt: true,

        // Tab 3: Kasir & Keranjang
        allowNegativeStock: false,
        allowManualDiscount: true,
        maxDiscountPercent: 100,
        allowCustomPrice: false,
        requireCustomerForOrder: false,
        allowVoidOrRefundByCashier: false,
    };
}

export type StoreSettingsRow = InferSelectModel<typeof storeSettings>;

/**
 * Mapper bersih dari row Drizzle (store_settings) ke domain type StoreSettings
 */
export function mapStoreSettingsRowToDomain(
    storeId: string,
    row?: StoreSettingsRow | null,
): StoreSettings {
    if (!row) {
        return getDefaultStoreSettings(storeId);
    }

    return {
        id: row.id,
        storeId: row.storeId,
        timezone: row.timezone as StoreTimezone,
        currencyCode: row.currencyCode,

        // Tab 2: Pajak & Invoice
        taxEnabled: row.taxEnabled,
        taxName: row.taxName,
        taxRate: Number(row.taxRate ?? 11),
        taxInclusive: row.taxInclusive,
        serviceChargeEnabled: row.serviceChargeEnabled,
        serviceChargeRate: Number(row.serviceChargeRate ?? 0),
        roundingMode: row.roundingMode,
        invoicePrefix: row.invoicePrefix,
        invoiceResetPeriod: row.invoiceResetPeriod,
        invoicePaddingDigits: row.invoicePaddingDigits,
        receiptHeader: row.receiptHeader ?? "",
        receiptFooter: row.receiptFooter ?? "Terima kasih telah berbelanja!",
        autoPrintReceipt: row.autoPrintReceipt,

        // Tab 3: Kasir & Keranjang
        allowNegativeStock: row.allowNegativeStock,
        allowManualDiscount: row.allowManualDiscount,
        maxDiscountPercent: Number(row.maxDiscountPercent ?? 100),
        allowCustomPrice: row.allowCustomPrice,
        requireCustomerForOrder: row.requireCustomerForOrder,
        allowVoidOrRefundByCashier: row.allowVoidOrRefundByCashier,
    };
}
