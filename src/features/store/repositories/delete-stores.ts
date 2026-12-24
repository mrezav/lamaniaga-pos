import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { stores, storeMembers, storeSettings } from "@/db/schema";

export async function deleteStoresByNames(targetNames: string[]) {
    return await db.transaction(async (tx) => {
        // 1. Cari semua store_id yang cocok
        const matchedStores = await tx
            .select({ id: stores.id })
            .from(stores)
            .where(inArray(stores.name, targetNames));

        const storeIds = matchedStores.map((s) => s.id);
        if (storeIds.length === 0) return { deletedCount: 0 };

        // 2. Hapus store_members & store_settings terlebih dahulu
        await tx
            .delete(storeMembers)
            .where(inArray(storeMembers.storeId, storeIds));

        await tx
            .delete(storeSettings)
            .where(inArray(storeSettings.storeId, storeIds));

        // 3. Hapus data utama di tabel stores
        const deletedStores = await tx
            .delete(stores)
            .where(inArray(stores.id, storeIds))
            .returning({ id: stores.id, name: stores.name });

        return {
            deletedCount: deletedStores.length,
            deletedStores,
        };
    });
}

// Pemanggilan:
// await deleteStoresByNames(["YourStore", "my store", "last store"]);
