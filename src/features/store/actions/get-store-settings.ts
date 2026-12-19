// src/features/store/actions/store-settings.ts
"use server";

import { verifyAuth } from "@/lib/auth";
import { getStoreBySlug } from "@/lib/store";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { getErrorMessage } from "@/utils";
import { findStoreAndSettingsById } from "../repositories/find-store-settings";
import type { StoreAndSettings } from "../types/store-settings";

export type StoreSettingsProps =
    | { success: true; data: StoreAndSettings }
    | { success: false; error: string };

export async function getStoreSettings(
    storeSlug: string,
): Promise<StoreSettingsProps> {
    try {
        await verifyAuth();
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "store", UserAction.EDIT);

        const data = await findStoreAndSettingsById(store.id);

        if (!data) {
            return {
                success: false,
                error: "Data pengaturan toko tidak ditemukan.",
            };
        }

        return {
            success: true,
            data,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
