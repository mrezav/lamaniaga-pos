"use server";

import { checkPermission } from "@/lib/permission";
import { getStoreBySlug } from "@/lib/store";
import { UserAction } from "@/types";
import { getErrorMessage } from "@/utils";
import { softDeleteCustomer } from "../repositories/delete";

export async function deleteCustomerAction(
    storeSlug: string,
    customerId: string,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "customer", UserAction.DELETE);
        const result = await softDeleteCustomer(customerId, store.id);
        if (!result) {
            throw new Error("Data pelanggan tidak ditemukan");
        }
        return { success: true, data: result };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
