"use client";

import { useQuery } from "@tanstack/react-query";

import type { ReportDateRange } from "@/features/report/types";
import { getTopProductsAction } from "../actions/get-top-product";

interface UseTopProductsReportParams {
    storeSlug: string;
    dateRange: ReportDateRange;
    limit?: number;
}

export function useTopProductsReport({
    storeSlug,
    dateRange,
    limit = 10,
}: UseTopProductsReportParams) {
    return useQuery({
        queryKey: [
            "report",
            storeSlug,
            "top-products",
            dateRange.preset,
            dateRange.from,
            dateRange.to,
            limit,
        ],
        queryFn: async () => {
            const res = await getTopProductsAction({
                storeSlug,
                dateRange,
                limit,
            });
            if (!res.success) {
                throw new Error(res.error);
            }
            return res.data;
        },
        enabled: Boolean(storeSlug && dateRange.from && dateRange.to),
    });
}
