"use server";

import { getErrorMessage } from "@/utils";
import { CustomerFormInput, customerSchema } from "../schemas/customer";
import { getStoreBySlug } from "@/lib/store";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { updateCustomerRepo } from "../repositories/update";
import { revalidatePath } from "next/cache";

export async function updateCustomerAction(
    storeSlug: string,
    customerId: string,
    input: CustomerFormInput,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "customer", UserAction.EDIT);
        const validatedFields = customerSchema.safeParse(input);
        if (!validatedFields.success) {
            return {
                success: false,
                validationErrors: validatedFields.error.flatten().fieldErrors,
            };
        }
        const data = validatedFields.data;
        const result = await updateCustomerRepo(customerId, store.id, {
            name: data.name,
            phone: data.phone,
            email: data.email,
            address: data.address,
            notes: data.notes,
        });
        if (!result) {
            return {
                success: false,
                error: "Pelanggan tidak ditemukan atau sudah dihapus.",
            };
        }

        revalidatePath(`/stores/${storeSlug}/customers`);
        return {
            success: true,
            data: result,
        };
    } catch (error: unknown) {
        return { success: false, error: getErrorMessage(error) };
    }
}
