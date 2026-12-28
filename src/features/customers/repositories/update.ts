import { db } from "@/db";
import { CustomerFormInput } from "../schemas/customer";
import { customers } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";

export async function updateCustomerRepo(
    customerId: string,
    storeId: string,
    data: CustomerFormInput,
) {
    const [updatedCustomer] = await db
        .update(customers)
        .set({
            name: data.name,
            phone: data.phone || null,
            email: data.email || null,
            address: data.address || null,
            notes: data.notes || null,
            updatedAt: new Date().toISOString(),
        })
        .where(
            and(
                eq(customers.id, customerId),
                eq(customers.storeId, storeId),
                isNull(customers.deletedAt),
            ),
        )
        .returning();

    return updatedCustomer ?? null;
}
