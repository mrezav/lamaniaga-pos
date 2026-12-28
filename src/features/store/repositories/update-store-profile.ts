// src/features/store/repositories/store-settings.repository.ts
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { stores, storeSettings } from "@/db/schema";
import type { StoreProfileTabInput } from "../schemas/store-settings";

// Tipe parameter transaksi agar seragam dengan repository lainnya
type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * 1. Update Profil & Pengaturan Regional Toko
 * Menggunakan transaksi karena menyentuh tabel `stores` dan `store_settings`.
 */
export async function upsertStoreProfile(
    userId: string,
    storeId: string,
    input: StoreProfileTabInput,
    tx?: DbTransaction,
) {
    // return await db.transaction(async (tx) => {
    // Update tabel `stores` (slug sengaja tidak di-update)
    const client = tx || db;

    const [updatedStore] = await client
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
    const [updatedSettings] = await client
        .insert(storeSettings)
        .values({
            storeId: storeId,
            timezone: input.timezone,
            currencyCode: input.currencyCode,
            modifiedBy: userId,
        })
        .onConflictDoUpdate({
            target: storeSettings.storeId,
            set: {
                timezone: input.timezone,
                currencyCode: input.currencyCode,
                modifiedBy: userId,
            },
        })
        .returning();

    return {
        store: updatedStore,
        settings: updatedSettings,
    };
    // });
}
