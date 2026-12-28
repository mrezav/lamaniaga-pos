import { and, eq, gte, lte, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import {
    PaymentStatus,
    transactionItems,
    transactions,
} from "@/db/schema/transactions";
import type { CashierSummaryRow } from "@/features/report/types";
import { toDateRangeIsoBounds } from "@/utils/date"; // sesuaikan path jika berbeda

export interface FindCashierSummaryParams {
    storeId: string;
    from: string; // YYYY-MM-DD
    to: string; // YYYY-MM-DD
}

export async function findCashierSummaryByStore({
    storeId,
    from,
    to,
}: FindCashierSummaryParams): Promise<CashierSummaryRow[]> {
    const { startIso, endIso } = toDateRangeIsoBounds(from, to);

    const txFiltered = db
        .select({
            id: transactions.id,
            userId: transactions.userId,
            cashierName: transactions.cashierName,
            totalAmount: transactions.totalAmount,
        })
        .from(transactions)
        .where(
            and(
                eq(transactions.storeId, storeId),
                ne(transactions.paymentStatus, PaymentStatus.CANCELLED),
                gte(transactions.createdAt, startIso),
                lte(transactions.createdAt, endIso),
            ),
        )
        .as("tx_filtered");

    const itemAgg = db
        .select({
            transactionId: transactionItems.transactionId,
            totalQty:
                sql<string>`COALESCE(SUM(${transactionItems.quantity}), 0)`.as(
                    "total_qty",
                ),
        })
        .from(transactionItems)
        .groupBy(transactionItems.transactionId)
        .as("item_agg");

    const rows = await db
        .select({
            userId: txFiltered.userId,
            cashierName: txFiltered.cashierName,
            transactionCount: sql<number>`COUNT(${txFiltered.id})::int`,
            grossRevenue: sql<string>`COALESCE(SUM(${txFiltered.totalAmount}), 0)`,
            pcsSold: sql<string>`COALESCE(SUM(${itemAgg.totalQty}), 0)`,
        })
        .from(txFiltered)
        .leftJoin(itemAgg, eq(txFiltered.id, itemAgg.transactionId))
        .groupBy(txFiltered.userId, txFiltered.cashierName);

    return rows.map((row, index) => ({
        cashierKey: row.userId ?? `${row.cashierName}-${index}`,
        cashierName: row.cashierName,
        userId: row.userId,
        transactionCount: Number(row.transactionCount ?? 0),
        pcsSold: Number(row.pcsSold ?? 0),
        grossRevenue: Number(row.grossRevenue ?? 0),
    }));
}
