"use server";

import { getStoreBySlug } from "@/lib/store";
import {
    StoreInvoiceTaxTabInput,
    storeInvoiceTaxTabSchema,
} from "../schemas/store-settings";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { upsertStoreInvoiceTax } from "../repositories/update-store-invoice-tax";
import { revalidatePath } from "next/cache";
import { getErrorMessage } from "@/utils";

export async function UpdateStoreInvoiceTaxAction(
    storeSlug: string,
    input: StoreInvoiceTaxTabInput,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        const { userId } = await checkPermission(
            store.id,
            "setting",
            UserAction.EDIT,
        );

        const parsed = storeInvoiceTaxTabSchema.safeParse(input);
        if (!parsed.success) {
            return {
                success: false,
                validationErrors: parsed.error.flatten().fieldErrors,
            };
        }

        const data = await upsertStoreInvoiceTax(userId, store.id, parsed.data);
        revalidatePath(`/stores/${storeSlug}/settings`);

        return {
            success: true,
            data: data,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
