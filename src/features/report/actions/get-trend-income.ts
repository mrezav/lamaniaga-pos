"use server";

import { getStoreBySlug } from "@/lib/store";
import { reportDateRangeSchema } from "../schemas/report";
import { ReportDateRange } from "../types";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { findRevenueTrendByStoreAndRange } from "../repositories/find-trend-income";

import { getErrorMessage } from "@/utils";

export async function getRevenueTrendAction(
    storeSlug: string,
    dateRange: ReportDateRange,
) {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "report", UserAction.VIEW);
        const parsedRange = reportDateRangeSchema.parse(dateRange);

        const data = await findRevenueTrendByStoreAndRange({
            storeId: store.id,
            from: parsedRange.from,
            to: parsedRange.to,
        });

        return {
            data,
            success: true,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
