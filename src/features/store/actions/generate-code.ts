"use server";

import { checkPermission } from "@/lib/permission";

import { setJoinCode } from "../repositories";
import { UserAction } from "@/types";
import { generateJoinStoreCode, getErrorMessage } from "@/utils";
import { getStoreBySlug } from "@/lib/store";

export async function generateJoinCodeAction(storeSlug: string) {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "join-code", UserAction.CREATE);

        const joinCode = await generateJoinStoreCode();

        // Update the store's join code
        await setJoinCode(store.id, joinCode);

        return { success: true, data: joinCode };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
