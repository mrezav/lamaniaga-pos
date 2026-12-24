// src/features/store/repositories/store-settings.repository.ts
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { stores, storeSettings } from "@/db/schema";
import type { StoreProfileTabInput } from "../schemas/store-settings";

/**
 * 1. Update Profil & Pengaturan Regional Toko
 * Menggunakan transaksi karena menyentuh tabel `stores` dan `store_settings`.
 */
export async function updateStoreProfileRepo(
    userId: string,
    storeId: string,
    input: StoreProfileTabInput,
) {
    return await db.transaction(async (tx) => {
        // Update tabel `stores` (slug sengaja tidak di-update)
        const [updatedStore] = await tx
            .update(stores)
            .set({
                name: input.name,
                address: input.address || null,
                phoneNumber: input.phoneNumber || null,
                logoUrl: input.logoUrl || null,
                bannerUrl: input.bannerUrl || null,
                isActive: input.isActive,
                modifiedBy: userId,
            })
            .where(eq(stores.id, storeId))
            .returning();

        if (!updatedStore) {
            throw new Error("Toko tidak ditemukan.");
        }

        // Update tabel `store_settings` untuk regional (timezone & currency)
        const [updatedSettings] = await tx
            .update(storeSettings)
            .set({
                timezone: input.timezone,
                currencyCode: input.currencyCode,
                modifiedBy: userId,
            })
            .where(eq(storeSettings.storeId, updatedStore.id))
            .returning();

        return {
            store: updatedStore,
            settings: updatedSettings,
        };
    });
}

/**
 * 2. Update Pajak, Biaya Layanan, Pembulatan & Format Invoice/Struk
 */
// export async function updateStoreInvoiceTaxRepo(
//     storeId: string,
//     input: StoreInvoiceTaxTabInput,
// ) {
//     const [updatedSettings] = await db
//         .update(storeSettings)
//         .set({
//             taxEnabled: input.taxEnabled,
//             taxName: input.taxName,
//             // Konversi ke string jika kolom Drizzle memakai numeric/decimal
//             taxRate: input.taxRate.toString(),
//             taxInclusive: input.taxInclusive,
//             serviceChargeEnabled: input.serviceChargeEnabled,
//             serviceChargeRate: input.serviceChargeRate.toString(),
//             roundingMode: input.roundingMode,
//             invoicePrefix: input.invoicePrefix,
//             invoiceResetPeriod: input.invoiceResetPeriod,
//             invoicePaddingDigits: input.invoicePaddingDigits,
//             receiptHeader: input.receiptHeader || null,
//             receiptFooter: input.receiptFooter || null,
//             autoPrintReceipt: input.autoPrintReceipt,
//         })
//         .where(eq(storeSettings.storeId, storeId))
//         .returning();

//     if (!updatedSettings) {
//         throw new Error("Pengaturan toko tidak ditemukan.");
//     }

//     return updatedSettings;
// }

/**
 * 3. Update Aturan Operasional POS (Rules)
 * Sesuaikan nama kolom di `.set(...)` dengan field yang ada pada `StoreRuleTabInput`.
 */
// export async function updateStoreRuleRepo(
//     storeSlug: string,
//     input: StoreRuleTabInput,
// ) {
//     const storeId = await getStoreIdBySlug(storeSlug);

//     const [updatedSettings] = await db
//         .update(storeSettings)
//         .set({
//             ...input,
//             updatedAt: new Date().toISOString(),
//         })
//         .where(eq(storeSettings.storeId, storeId))
//         .returning();

//     if (!updatedSettings) {
//         throw new Error("Pengaturan toko tidak ditemukan.");
//     }

//     return updatedSettings;
// }
