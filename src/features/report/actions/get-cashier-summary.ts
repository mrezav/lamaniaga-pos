"use server";

import { reportDateRangeSchema } from "@/features/report/schemas/report";
import { CashierSummaryRow, ReportDateRange } from "../types";
import { getStoreBySlug } from "@/lib/store";
import { UserAction } from "@/types";
import { checkPermission } from "@/lib/permission";
import { findCashierSummaryByStore } from "../repositories/find-cashier-summary";
import { getErrorMessage } from "@/utils";

interface GetCashierInput {
    storeSlug: string;
    dateRange: ReportDateRange;
}

export type ActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: string };

export async function getCashierSummaryAction({
    storeSlug,
    dateRange,
}: GetCashierInput): Promise<ActionResult<CashierSummaryRow[]>> {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "report", UserAction.VIEW);
        const parsedRange = reportDateRangeSchema.safeParse(dateRange);
        if (!parsedRange.success) {
            throw new Error("Parameter laporan kasir tidak valid");
        }

        const summary = await findCashierSummaryByStore({
            storeId: store.id,
            from: parsedRange.data.from,
            to: parsedRange.data.to,
        });
        return {
            success: true,
            data: summary,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
