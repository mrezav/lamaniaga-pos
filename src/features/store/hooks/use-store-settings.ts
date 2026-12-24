"use client";

import { useQuery } from "@tanstack/react-query";
import type { StoreAndSettings } from "../types/store-settings";
import { getStoreSettings } from "../actions/get-store-settings";

// Cukup 1 fungsi saja, tidak perlu .all atau .detail
export const getStoreSettingsKey = (storeSlug: string) => [
    "store-settings",
    storeSlug,
];

interface UseStoreSettingsOptions {
    initialData?: StoreAndSettings;
}

export function useStoreSettings(
    storeSlug: string,
    options?: UseStoreSettingsOptions,
) {
    return useQuery({
        queryKey: getStoreSettingsKey(storeSlug),
        queryFn: async () => {
            const response = await getStoreSettings(storeSlug);

            if (!response.success) {
                throw new Error(response.error);
            }

            return response.data;
        },
        enabled: Boolean(storeSlug),
        initialData: options?.initialData,
        staleTime: 1000 * 60 * 5, // Cache 5 menit; akan otomatis segar kembali saat invalidateQueries dipanggil setelah mutasi
    });
}
