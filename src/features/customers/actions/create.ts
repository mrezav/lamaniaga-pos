"use server";

import { getStoreBySlug } from "@/lib/store";
import { createCustomerSchema, CustomerFormInput } from "../schemas/customer";
import { getErrorMessage } from "@/utils";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { createCustomer } from "../repositories/create";

export async function createCustomerAction(
    storeSlug: string,
    input: CustomerFormInput,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        const { userId } = await checkPermission(
            store.id,
            "customer",
            UserAction.CREATE,
        );

        const validatedFields = createCustomerSchema.safeParse(input);
        if (!validatedFields.success) {
            return {
                success: false,
                validationErrors: validatedFields.error.flatten().fieldErrors,
            };
        }
        const data = validatedFields.data;

        const result = await createCustomer(userId, {
            name: data.name,
            storeId: store.id,
            phone: data.phone || null,
            email: data.email || null,
            address: data.address || null,
            notes: data.notes || null,
            modifiedBy: userId,
        });

        return {
            success: true,
            data: result,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
