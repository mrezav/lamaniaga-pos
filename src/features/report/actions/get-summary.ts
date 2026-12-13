"use server";

import { getStoreBySlug } from "@/lib/store";
import { ReportDateRange, ReportSummaryData } from "../types";
import { checkPermission } from "@/lib/permission";
import { UserAction } from "@/types";
import { reportDateRangeSchema } from "../schemas/report";
import { findReportSummaryByStoreAndRange } from "../repositories/find-summary";
import { getErrorMessage } from "@/utils";

interface GetReportSummaryInput {
    storeSlug: string;
    dateRange: ReportDateRange;
}

export type ActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: string };

export async function getReportSummaryAction({
    storeSlug,
    dateRange,
}: GetReportSummaryInput): Promise<ActionResult<ReportSummaryData>> {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "product", UserAction.VIEW);

        const parsedRange = reportDateRangeSchema.safeParse(dateRange);
        if (!parsedRange.success) {
            return {
                success: false,
                error:
                    parsedRange.error.issues[0]?.message ??
                    "Rentang tanggal tidak valid.",
            };
        }

        const summary = await findReportSummaryByStoreAndRange({
            storeId: store.id,
            from: parsedRange.data.from,
            to: parsedRange.data.to,
        });

        return { success: true, data: summary };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
