"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ReportDateRange } from "../types";
import { getRevenueTrendAction } from "../actions/get-trend-income";

export function useRevenueTrend(storeSlug: string, dateRange: ReportDateRange) {
    return useQuery({
        queryKey: [
            "report",
            storeSlug,
            "trend-income",
            dateRange.preset,
            dateRange.from,
            dateRange.to,
        ],
        queryFn: () => getRevenueTrendAction(storeSlug, dateRange),
        enabled: Boolean(storeSlug && dateRange.from && dateRange.to),
        placeholderData: keepPreviousData,
    });
}
