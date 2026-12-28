"use server";

import { getStoreBySlug } from "@/lib/store";
import { ReportDateRange } from "../types";
import { UserAction } from "@/types";
import { checkPermission } from "@/lib/permission";
import { reportDateRangeSchema } from "../schemas/report";
import { findTopProductsByStore } from "../repositories/find-top-product";
import { getErrorMessage } from "@/utils";

interface GetTopProductsInput {
    storeSlug: string;
    dateRange: ReportDateRange;
    limit?: number;
}

export async function getTopProductsAction({
    storeSlug,
    dateRange,
    limit = 10,
}: GetTopProductsInput) {
    try {
        const store = await getStoreBySlug(storeSlug);
        await checkPermission(store.id, "report", UserAction.VIEW);

        const parsedRange = reportDateRangeSchema.safeParse(dateRange);
        if (!parsedRange.success) {
            throw new Error("Parameter laporan produk terlaris tidak valid");
        }

        const data = await findTopProductsByStore({
            storeId: store.id,
            from: parsedRange.data.from,
            to: parsedRange.data.to,
            limit,
        });

        return {
            success: true,
            data,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
