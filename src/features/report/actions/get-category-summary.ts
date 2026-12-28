"use server";

import { getStoreBySlug } from "@/lib/store";
import { UserAction } from "@/types";
import { checkPermission } from "@/lib/permission";
import { reportDateRangeSchema } from "../schemas/report";
import { findCategorySummaryByStore } from "../repositories/find-category-summary";
import { getErrorMessage, ReportDateRange } from "@/utils";

interface GetCategoryInput {
    storeSlug: string;
    dateRange: ReportDateRange;
}

export async function getCategorySummaryAction({
    storeSlug,
    dateRange,
}: GetCategoryInput) {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "report", UserAction.VIEW);

        const parsedRange = reportDateRangeSchema.safeParse(dateRange);
        if (!parsedRange.success) {
            throw new Error("Parameter laporan kategori tidak valid");
        }

        const summary = await findCategorySummaryByStore({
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
