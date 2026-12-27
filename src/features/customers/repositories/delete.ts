import { db } from "@/db";
import { customers } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";

// Soft delete customer
export async function softDeleteCustomer(customerId: string, storeId: string) {
    const [deleted] = await db
        .update(customers)
        .set({ deletedAt: new Date().toISOString() })
        .where(
            and(
                eq(customers.id, customerId),
                eq(customers.storeId, storeId),
                isNull(customers.deletedAt),
            ),
        )
        .returning();
    return deleted ?? null;
}
