import { and, eq, gte, lte, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import { categories } from "@/db/schema/categories";
import { products } from "@/db/schema/products";
import {
    PaymentStatus,
    transactionItems,
    transactions,
} from "@/db/schema/transactions";
import { toDateRangeIsoBounds } from "@/utils/date";
import { CategorySummaryRow } from "../types";

export interface FindCategorySummaryParams {
    storeId: string;
    from: string; // YYYY-MM-DD
    to: string; // YYYY-MM-DD
}

export async function findCategorySummaryByStore({
    storeId,
    from,
    to,
}: FindCategorySummaryParams): Promise<CategorySummaryRow[]> {
    const { startIso, endIso } = toDateRangeIsoBounds(from, to);

    const rows = await db
        .select({
            categoryId: categories.id,
            categoryName: sql<string>`COALESCE(${categories.name}, 'Tanpa Kategori')`,
            pcsSold: sql<string>`COALESCE(SUM(${transactionItems.quantity}), 0)`,
            grossRevenue: sql<string>`COALESCE(SUM(${transactionItems.subtotal}), 0)`,
        })
        .from(transactionItems)
        .innerJoin(
            transactions,
            eq(transactionItems.transactionId, transactions.id),
        )
        .leftJoin(products, eq(transactionItems.productId, products.id))
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(
            and(
                eq(transactions.storeId, storeId),
                ne(transactions.paymentStatus, PaymentStatus.CANCELLED),
                gte(transactions.createdAt, startIso),
                lte(transactions.createdAt, endIso),
            ),
        )
        .groupBy(categories.id, categories.name);

    return rows.map((row, index) => ({
        categoryKey: row.categoryId ?? `uncategorized-${index}`,
        categoryId: row.categoryId,
        categoryName: row.categoryName,
        pcsSold: Number(row.pcsSold ?? 0),
        grossRevenue: Number(row.grossRevenue ?? 0),
    }));
}
