"use server";

import { getStoreBySlug } from "@/lib/store";
import {
    StoreProfileTabInput,
    storeProfileTabSchema,
} from "../schemas/store-settings";
import { getErrorMessage } from "@/utils";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { updateStoreProfileRepo } from "../repositories/update-store-profile";
import { revalidatePath } from "next/cache";

export async function updateStoreProfileAction(
    storeSlug: string,
    rawInput: StoreProfileTabInput,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        const { userId } = await checkPermission(
            store.id,
            "setting",
            UserAction.EDIT,
        );
        const validatedFields = storeProfileTabSchema.safeParse(rawInput);
        if (!validatedFields.success) {
            return {
                success: false,
                validationErrors: validatedFields.error.flatten().fieldErrors,
            };
        }

        const result = await updateStoreProfileRepo(
            userId,
            store.id,
            validatedFields.data,
        );

        // 4. Bersihkan cache Next.js Server Component (layout/sidebar nama toko, dll.)
        revalidatePath(`/stores/${storeSlug}`, "layout");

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
