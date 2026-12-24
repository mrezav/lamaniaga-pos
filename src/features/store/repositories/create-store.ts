// src/features/store/repositories/create-store.ts
import { db } from "@/db";
import {
    MemberRole,
    MemberStatus,
    storeMembers,
    storeSettings,
} from "@/db/schema";
import { stores } from "@/db/schema/stores";
import { CurrencyCode, StoreTimezone } from "@/types";
import { eq } from "drizzle-orm";

export interface CreateStoreInput {
    userId: string;
    name: string;
    slug: string;
    joinCode: string;
    timezone: StoreTimezone;
    currencyCode: CurrencyCode;
    address?: string;
    phoneNumber?: string;
    logoUrl?: string;
    bannerUrl?: string;
}

/**
 * Mengecek apakah slug sudah terdaftar di tabel stores
 * (Tanpa filter deletedAt agar tetap selaras dengan unique constraint DB)
 */
export async function isSlugExistsRepository(slug: string): Promise<boolean> {
    const existing = await db.query.stores.findFirst({
        columns: { id: true },
        where: eq(stores.slug, slug),
    });

    return Boolean(existing);
}

/**
 * Transaksi atomik pembuatan toko baru dan pendaftaran user sebagai owner di store_members
 */
export async function createStoreRepository(
    input: CreateStoreInput,
): Promise<{ id: string; slug: string }> {
    return await db.transaction(async (tx) => {
        const [newStore] = await tx
            .insert(stores)
            .values({
                name: input.name,
                slug: input.slug,
                joinCode: input.joinCode,
                address: input.address || null,
                phoneNumber: input.phoneNumber || null,
                logoUrl: input.logoUrl || null,
                bannerUrl: input.bannerUrl || null,
                isActive: true,
                modifiedBy: input.userId,
            })
            .returning({
                id: stores.id,
                slug: stores.slug,
            });

        await tx.insert(storeMembers).values({
            storeId: newStore.id,
            userId: input.userId,
            role: MemberRole.OWNER,
            status: MemberStatus.ACTIVE,
        });

        await tx.insert(storeSettings).values({
            storeId: newStore.id,
            timezone: input.timezone,
            currencyCode: input.currencyCode,
        });

        return newStore;
    });
}
