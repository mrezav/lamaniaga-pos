import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { stores } from "@/db/schema/stores";
import { storeSettings } from "@/db/schema";
import { mapToStoreSettingsBundle } from "./mapper-store-settings";
import { StoreAndSettings } from "../types/store-settings";

export type StoreSettingsInsert = typeof storeSettings.$inferInsert;
export type StoreUpdateValues = Partial<typeof stores.$inferInsert>;

export async function findStoreAndSettingsById(
    storeId: string,
): Promise<StoreAndSettings | null> {
    const result = await db.query.stores.findFirst({
        where: and(eq(stores.id, storeId), isNull(stores.deletedAt)),
        with: {
            settings: true,
        },
    });

    if (!result) return null;

    const { settings, ...storeRow } = result;
    return mapToStoreSettingsBundle(storeRow, settings);
}
