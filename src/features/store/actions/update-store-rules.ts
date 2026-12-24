// src/features/store/actions/store-settings.ts
"use server";

import { revalidatePath } from "next/cache";
import { getStoreBySlug } from "@/lib/store";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { upsertStorePosRules } from "../repositories/upsert-pos-rules";
import { getErrorMessage } from "@/utils";
import {
    StoreRulesTabInput,
    storeRulesTabSchema,
} from "../schemas/store-settings";

export async function updateStoreRulesAction(
    storeSlug: string,
    rawInput: StoreRulesTabInput,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        const { userId } = await checkPermission(
            store.id,
            "setting",
            UserAction.EDIT,
        );

        // Validasi payload di sisi server menggunakan Zod
        const parsed = storeRulesTabSchema.safeParse(rawInput);
        if (!parsed.success) {
            return {
                success: false as const,
                error: "Periksa kembali data aturan POS yang dimasukkan.",
                validationErrors: parsed.error.flatten().fieldErrors,
            };
        }

        // Eksekusi upsert ke database melalui repository
        const updatedSettings = await upsertStorePosRules(
            userId,
            store.id,
            parsed.data,
        );

        // Revalidasi cache halaman pengaturan toko & kasir (POS)
        revalidatePath(`/stores/${storeSlug}/settings`);

        return {
            success: true,
            data: updatedSettings,
        };
    } catch (error: unknown) {
        console.error("[updateStorePosRulesAction]:", error);
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
