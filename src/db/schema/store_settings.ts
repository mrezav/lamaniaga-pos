// src/db/schema/store-settings.ts
import {
    pgTable,
    uuid,
    text,
    boolean,
    numeric,
    integer,
    timestamp,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { stores } from "./stores";
import {
    InvoiceResetPeriod,
    RoundingMode,
} from "@/features/store/types/store-settings";
import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from "@/types";
import { users } from "./users";

export const storeSettings = pgTable("store_settings", {
    id: uuid().defaultRandom().primaryKey().notNull(), // Primary key unik pengaturan toko
    storeId: uuid("store_id")
        .notNull()
        .unique()
        .references(() => stores.id, { onDelete: "cascade" }), // Relasi 1-to-1 ke stores; terhapus otomatis jika toko dihapus

    // Zona Waktu & Mata Uang
    timezone: text("timezone").default(DEFAULT_TIMEZONE).notNull(), // Zona waktu lokal untuk laporan, struk, dan batas hari operasional
    currencyCode: text("currency_code").default(DEFAULT_CURRENCY).notNull(), // Kode mata uang ISO (misal: IDR, USD)

    // Pajak & Biaya Tambahan
    taxEnabled: boolean("tax_enabled").default(false).notNull(), // Aktif/nonaktif perhitungan pajak transaksi
    taxName: text("tax_name").default("PPN").notNull(), // Label pajak pada struk/laporan (misal: PPN, PB1)
    taxRate: numeric("tax_rate", { precision: 5, scale: 2 })
        .default("11.00")
        .notNull(), // Tarif pajak dalam persen (0.00 - 100.00)
    taxInclusive: boolean("tax_inclusive").default(false).notNull(), // True jika harga katalog sudah termasuk pajak
    serviceChargeEnabled: boolean("service_charge_enabled")
        .default(false)
        .notNull(), // Aktif/nonaktif biaya layanan tambahan
    serviceChargeRate: numeric("service_charge_rate", {
        precision: 5,
        scale: 2,
    })
        .default("0.00")
        .notNull(), // Tarif biaya layanan dalam persen
    roundingMode: text("rounding_mode")
        .$type<RoundingMode>()
        .default("none")
        .notNull(), // Aturan pembulatan total: none | nearest_100 | nearest_500 | nearest_1000

    // Format Invoice & Counter
    invoicePrefix: text("invoice_prefix").default("INV").notNull(), // Awalan nomor invoice per toko (misal: INV-SMI)
    invoiceResetPeriod: text("invoice_reset_period")
        .$type<InvoiceResetPeriod>()
        .default("monthly")
        .notNull(), // Periode reset nomor urut: never | daily | monthly | yearly
    invoicePaddingDigits: integer("invoice_padding_digits")
        .default(4)
        .notNull(), // Jumlah digit padding nomor urut (4 -> 0001)
    invoiceLastNumber: integer("invoice_last_number").default(0).notNull(), // Counter nomor urut terakhir untuk generate atomik di transaksi DB
    invoiceLastPeriodKey: text("invoice_last_period_key"), // Penanda periode counter terakhir (misal: "2026-12" atau "2026-12-16")
    receiptHeader: text("receipt_header"), // Teks tambahan di bagian atas struk (misal: NPWP atau info cabang)
    receiptFooter: text("receipt_footer").default(
        "Terima kasih telah berbelanja!",
    ), // Teks penutup/catatan kaki pada struk
    autoPrintReceipt: boolean("auto_print_receipt").default(true).notNull(), // Otomatis memicu cetak struk setelah transaksi sukses

    // Aturan Kasir & Keranjang
    allowNegativeStock: boolean("allow_negative_stock")
        .default(false)
        .notNull(), // Izinkan checkout saat stok produk kurang/habis
    lowStockThreshold: integer("low_stock_threshold").default(3).notNull(), // Batas minimum stok untuk peringatan
    allowManualDiscount: boolean("allow_manual_discount")
        .default(true)
        .notNull(), // Izinkan kasir input diskon manual di keranjang
    maxDiscountPercent: numeric("max_discount_percent", {
        precision: 5,
        scale: 2,
    })
        .default("100.00")
        .notNull(), // Batas maksimal diskon manual yang diizinkan (dalam persen)
    allowCustomPrice: boolean("allow_custom_price").default(false).notNull(), // Izinkan kasir mengubah harga satuan langsung saat transaksi
    requireCustomerForOrder: boolean("require_customer_for_order")
        .default(false)
        .notNull(), // Wajibkan pilih/input data pelanggan sebelum checkout
    allowVoidOrRefundByCashier: boolean("allow_void_or_refund_by_cashier")
        .default(false)
        .notNull(), // Izinkan kasir melakukan void/refund tanpa eskalasi role lebih tinggi
    updatedAt: timestamp("updated_at", {
        withTimezone: true,
        mode: "string",
    })
        .defaultNow()
        .$onUpdate(() => sql`now()`), // Timestamp terakhir pengaturan diperbarui (UTC)
    modifiedBy: uuid("modified_by").references(() => users.id, {
        onDelete: "set null",
    }),
});

export const storeSettingsRelations = relations(storeSettings, ({ one }) => ({
    store: one(stores, {
        fields: [storeSettings.storeId],
        references: [stores.id],
    }),
}));

export const storesRelations = relations(stores, ({ one }) => ({
    settings: one(storeSettings),
}));

export type StoreSettingsRow = typeof storeSettings.$inferSelect;
