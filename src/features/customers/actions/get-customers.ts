"use server";

import { getCustomersParams } from "../types/customer";
import { getErrorMessage } from "@/utils";
import { getStoreBySlug } from "@/lib/store";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { findCustomersByStoreId } from "../repositories/find-many";

export async function getCustomersAction({
    storeSlug,
    search,
    page,
    limit,
    sortBy,
    sortOrder,
}: getCustomersParams) {
    try {
        const store = await getStoreBySlug(storeSlug);
        checkPermission(store.id, "customer", UserAction.VIEW);

        const safePage = Math.max(1, Number(page) || 1); // Menjaga agar nomor halaman tidak pernah kurang dari 1 dan selalu berupa angka valid.
        const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10)); // Menjaga agar jumlah data per halaman selalu berada di rentang 1 sampai 100.

        const payload = {
            storeId: store.id,
            search: (search ?? "").trim(),
            page: safePage,
            limit: safeLimit,
            sortBy,
            sortOrder,
        };

        const result = await findCustomersByStoreId(payload);
        return {
            success: true,
            data: result,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
            data: null,
        };
    }
}
