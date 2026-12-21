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
    lowStockThreshold: number;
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
