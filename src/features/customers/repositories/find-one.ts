import { db } from "@/db";
import { customers } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";

export async function findCustomerByIdAndStoreId(id: string, storeId: string) {
    return db.query.customers.findFirst({
        where: and(
            eq(customers.id, id),
            eq(customers.storeId, storeId),
            isNull(customers.deletedAt),
        ),
    });
}
