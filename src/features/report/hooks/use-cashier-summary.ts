"use client";

import { useQuery } from "@tanstack/react-query";

import type { ReportDateRange } from "@/features/report/types";
import { getCashierSummaryAction } from "../actions/get-cashier-summary";

interface UseCashierReportParams {
    storeSlug: string;
    dateRange: ReportDateRange;
}

export function useCashierReport({
    storeSlug,
    dateRange,
}: UseCashierReportParams) {
    return useQuery({
        queryKey: [
            "report",
            storeSlug,
            "cashier",
            dateRange.preset,
            dateRange.from,
            dateRange.to,
        ],
        queryFn: async () => {
            const res = await getCashierSummaryAction({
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
