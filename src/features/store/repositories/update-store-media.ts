import { db } from "@/db";
import { stores } from "@/db/schema/stores";
import { and, eq, isNull } from "drizzle-orm";

export async function updateStoreMediaUrl(
    storeId: string,
    type: "logo" | "banner",
    url: string | null,
) {
    const updateData = type === "logo" ? { logoUrl: url } : { bannerUrl: url };

    await db
        .update(stores)
        .set({
            ...updateData,
            updatedAt: new Date().toISOString(),
        })
        .where(and(eq(stores.id, storeId), isNull(stores.deletedAt)));
}
