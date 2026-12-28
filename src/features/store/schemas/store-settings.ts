import { z } from "zod";

export const ROUNDING_MODES = [
    "none",
    "nearest_100",
    "nearest_500",
    "nearest_1000",
] as const;

export const INVOICE_RESET_PERIODS = [
    "never",
    "daily",
    "monthly",
    "yearly",
] as const;

// Helper: Mengizinkan string kosong "" atau URL valid
const optionalUrlSchema = z
    .string()
    .trim()
    .refine(
        (val) => val === "" || z.url().safeParse(val).success,
        "Format URL tidak valid",
    );

// Helper: Mengizinkan string kosong "" atau nomor telepon valid
const optionalPhoneSchema = z
    .string()
    .trim()
    .refine(
        (val) => val === "" || /^[0-9+\-\s()]{8,20}$/.test(val),
        "Nomor telepon harus 8-20 digit angka",
    );

// ============================================================================
// 1. TAB 1: StoreProfileTab (Tabel: stores + timezone & currencyCode)
// ============================================================================
export const storeProfileTabSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Nama toko minimal 2 karakter")
        .max(100, "Nama toko maksimal 100 karakter"),
    slug: z
        .string()
        .trim()
        .toLowerCase()
        .min(3, "Slug toko minimal 3 karakter")
        .max(60, "Slug toko maksimal 60 karakter")
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)",
        ),
    address: z.string().trim().max(300, "Alamat maksimal 300 karakter"),
    phoneNumber: optionalPhoneSchema,
    logoUrl: optionalUrlSchema,
    bannerUrl: optionalUrlSchema,
    isActive: z.boolean(),
    timezone: z.string().trim().min(1, "Zona waktu wajib dipilih"),
    currencyCode: z
        .string()
        .trim()
        .toUpperCase()
        .length(3, "Kode mata uang harus 3 karakter (contoh: IDR)"),
});

// ============================================================================
// 2. TAB 2: StoreInvoiceTaxTab (Tabel: store_settings)
// ============================================================================
export const storeInvoiceTaxTabSchema = z
    .object({
        // Pajak & Biaya Tambahan
        taxEnabled: z.boolean(),
        taxName: z.string().trim().max(20, "Nama pajak maksimal 20 karakter"),
        taxRate: z
            .number({ error: "Tarif pajak harus berupa angka" })
            .min(0, "Tarif pajak minimal 0%")
            .max(100, "Tarif pajak maksimal 100%"),
        // taxInclusive: z.boolean(),
        serviceChargeEnabled: z.boolean(),
        serviceChargeRate: z
            .number({ error: "Biaya layanan harus berupa angka" })
            .min(0, "Biaya layanan minimal 0%")
            .max(100, "Biaya layanan maksimal 100%"),
        roundingMode: z.enum(ROUNDING_MODES, {
            error: "Mode pembulatan tidak valid",
        }),

        // Format Invoice & Struk
        invoicePrefix: z
            .string()
            .trim()
            .toUpperCase()
            .min(1, "Awalan invoice wajib diisi")
            .max(15, "Awalan invoice maksimal 15 karakter")
            .regex(
                /^[A-Z0-9-]+$/,
                "Hanya boleh huruf kapital, angka, dan tanda hubung (-)",
            ),
        invoiceResetPeriod: z.enum(INVOICE_RESET_PERIODS, {
            error: "Periode reset invoice tidak valid",
        }),
        invoicePaddingDigits: z
            .number({ error: "Jumlah digit harus berupa angka" })
            .int("Harus bilangan bulat")
            .min(3, "Minimal 3 digit (contoh: 001)")
            .max(8, "Maksimal 8 digit"),
        receiptHeader: z
            .string()
            .trim()
            .max(500, "Header struk maksimal 500 karakter"),
        receiptFooter: z
            .string()
            .trim()
            .max(500, "Footer struk maksimal 500 karakter"),
        autoPrintReceipt: z.boolean(),
    })
    .superRefine((data, ctx) => {
        if (data.taxEnabled && data.taxName.trim().length === 0) {
            ctx.addIssue({
                code: "custom",
                path: ["taxName"],
                message: "Nama pajak wajib diisi saat pajak diaktifkan",
            });
        }
        if (data.taxEnabled && data.taxRate <= 0) {
            ctx.addIssue({
                code: "custom",
                path: ["taxRate"],
                message:
                    "Tarif pajak harus lebih dari 0% saat pajak diaktifkan",
            });
        }
        if (data.serviceChargeEnabled && data.serviceChargeRate <= 0) {
            ctx.addIssue({
                code: "custom",
                path: ["serviceChargeRate"],
                message: "Biaya layanan harus lebih dari 0% saat diaktifkan",
            });
        }
    });

// ============================================================================
// 3. TAB 3: StorePosRulesTab (Tabel: store_settings)
// ============================================================================
export const storeRulesTabSchema = z.object({
    allowNegativeStock: z.boolean(),
    lowStockThreshold: z
        .number({ error: "Batas minimum stok harus berupa angka" })
        .int("Harus berupa bilangan bulat")
        .min(0, "Minimal 0")
        .max(1000, "Maksimal 1000"),
    allowManualDiscount: z.boolean(),
    maxDiscountPercent: z
        .number({ error: "Maksimal diskon harus berupa angka" })
        .min(0, "Minimal 0%")
        .max(100, "Maksimal 100%"),
    allowCustomPrice: z.boolean(),
    requireCustomerForOrder: z.boolean(),
    allowVoidOrRefundByCashier: z.boolean(),
});

// ============================================================================
// Inferred Types & Discriminated Union untuk StoreSettingsTabs
// ============================================================================
export type StoreProfileTabInput = z.infer<typeof storeProfileTabSchema>;
export type StoreInvoiceTaxTabInput = z.infer<typeof storeInvoiceTaxTabSchema>;
export type StoreRulesTabInput = z.infer<typeof storeRulesTabSchema>;
