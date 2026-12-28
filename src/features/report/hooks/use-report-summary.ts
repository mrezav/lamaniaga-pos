"use client";

import { useQuery } from "@tanstack/react-query";
import { ReportDateRange } from "../types";
import { reportDateRangeSchema } from "../schemas/report";
import { getReportSummaryAction } from "../actions/get-summary";

export function useReportSummary(
    storeSlug: string,
    dateRange: ReportDateRange,
) {
    const isValidRange = reportDateRangeSchema.safeParse(dateRange).success;

    return useQuery({
        queryKey: [
            "reports",
            "summary",
            storeSlug,
            dateRange.from,
            dateRange.to,
        ],
        queryFn: async () => {
            const result = await getReportSummaryAction({
                storeSlug,
                dateRange,
            });

            if (!result.success) {
                throw new Error(result.error);
            }

            return result.data;
        },
        enabled: Boolean(storeSlug) && isValidRange,
        staleTime: 60 * 1000,
    });
}
