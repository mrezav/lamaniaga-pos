"use client";

import { useQuery } from "@tanstack/react-query";

import type { ReportDateRange } from "@/features/report/types";
import { getCategorySummaryAction } from "../actions/get-category-summary";

interface UseCategoryReportParams {
    storeSlug: string;
    dateRange: ReportDateRange;
}

export function useCategoryReport({
    storeSlug,
    dateRange,
}: UseCategoryReportParams) {
    return useQuery({
        queryKey: [
            "report",
            storeSlug,
            "category",
            dateRange.preset,
            dateRange.from,
            dateRange.to,
        ],
        queryFn: async () => {
            const res = await getCategorySummaryAction({
                storeSlug,
                dateRange,
            });
            if (!res.success) {
                throw new Error(res.error);
            }
            return res.data;
        },
        enabled: Boolean(storeSlug && dateRange.from && dateRange.to),
    });
}
