"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCustomersAction } from "../actions/get-customers";
import { getCustomersParams } from "../types/customer";

export function useCustomers({
    storeSlug,
    search = "",
    page = 1,
    limit = 10,
    sortBy = "name",
    sortOrder = "desc",
}: getCustomersParams) {
    return useQuery({
        queryKey: [
            "customers",
            storeSlug,
            { search, page, limit, sortBy, sortOrder },
        ],
        queryFn: async () => {
            const response = await getCustomersAction({
                storeSlug,
                search,
                page,
                limit,
                sortBy,
                sortOrder,
            });

            if (!response.success) {
                throw new Error(
                    response.error ?? "Gagal mengambil data pelanggan.",
                );
            }

            return response.data;
        },
        enabled: Boolean(storeSlug),
        placeholderData: keepPreviousData,
    });
}
