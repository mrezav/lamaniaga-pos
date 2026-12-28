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
        staleTime: 0, // Langsung dianggap stale sehingga otomatis refetch saat kasir kembali ke tab ini
        refetchOnWindowFocus: true,
        refetchInterval: 1000 * 60,
    });
}
