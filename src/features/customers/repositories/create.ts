import { db } from "@/db";
import { CustomerRow, customers, NewCustomer } from "@/db/schema";

export async function createCustomer(
    userId: string,
    data: NewCustomer,
): Promise<CustomerRow> {
    const [created] = await db
        .insert(customers)
        .values({
            name: data.name,
            storeId: data.storeId,
            phone: data.phone ?? null,
            email: data.email ?? null,
            address: data.address ?? null,
            notes: data.notes ?? null,
            modifiedBy: userId,
        })
        .returning();
    return created;
}
