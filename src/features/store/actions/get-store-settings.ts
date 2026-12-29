"use server";

import { getStoreBySlug } from "@/lib/store";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { getErrorMessage } from "@/utils";
import { findStoreAndSettingsByStoreId } from "../repositories/find-store-settings";
import type { StoreAndSettings } from "../types/store-settings";

export type StoreSettingsProps =
    | { success: true; data: StoreAndSettings }
    | { success: false; error: string };

export async function getStoreSettings(
    storeSlug: string,
): Promise<StoreSettingsProps> {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "setting", UserAction.VIEW);

        const data = await findStoreAndSettingsByStoreId(store.id);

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
