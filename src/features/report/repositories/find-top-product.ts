import { and, desc, eq, gte, lte, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema/products";
import {
    PaymentStatus,
    transactionItems,
    transactions,
} from "@/db/schema/transactions";
import type { TopProductRow } from "@/features/report/types";
import { toDateRangeIsoBounds } from "@/utils/date";

export interface FindTopProductsParams {
    storeId: string;
    from: string; // YYYY-MM-DD
    to: string; // YYYY-MM-DD
    limit?: number;
}

export async function findTopProductsByStore({
    storeId,
    from,
    to,
    limit = 10,
}: FindTopProductsParams): Promise<TopProductRow[]> {
    const { startIso, endIso } = toDateRangeIsoBounds(from, to);

    const pcsExpr = sql<number>`COALESCE(SUM(${transactionItems.quantity}), 0)::int`;
    const revenueExpr = sql<string>`COALESCE(SUM(${transactionItems.subtotal}), 0)`;
    const resolvedProductId = sql<string>`COALESCE(${products.id}::text, ${transactionItems.productId}::text, ${transactionItems.productName})`;
    const resolvedProductName = sql<string>`COALESCE(${products.name}, ${transactionItems.productName}, 'Produk Tanpa Nama')`;

    const rows = await db
        .select({
            id: resolvedProductId,
            productName: resolvedProductName,
            pcsSold: pcsExpr,
            grossRevenue: revenueExpr,
        })
        .from(transactionItems)
        .innerJoin(
            transactions,
            eq(transactionItems.transactionId, transactions.id),
        )
        .leftJoin(products, eq(transactionItems.productId, products.id))
        .where(
            and(
                eq(transactions.storeId, storeId),
                ne(transactions.paymentStatus, PaymentStatus.CANCELLED),
                gte(transactions.createdAt, startIso),
                lte(transactions.createdAt, endIso),
            ),
        )
        .groupBy(resolvedProductId, resolvedProductName)
        .orderBy(desc(pcsExpr), desc(revenueExpr))
        .limit(limit);

    return rows.map((row, index) => ({
        id: row.id || `top-prod-${index}`,
        productName: row.productName,
        pcsSold: Number(row.pcsSold ?? 0),
        grossRevenue: Number(row.grossRevenue ?? 0),
    }));
}
