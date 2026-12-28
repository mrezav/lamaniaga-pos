import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { PaymentStatus, transactions } from "@/db/schema";
import { toDateRangeIsoBounds } from "@/utils/date";
import type { RevenueTrendPoint } from "../types";

export interface FindRevenueTrendByStoreAndRangeParams {
    storeId: string;
    from: string; // YYYY-MM-DD
    to: string; // YYYY-MM-DD
}

function generateDateStringsInRange(from: string, to: string): string[] {
    const dates: string[] = [];
    const current = new Date(`${from}T00:00:00Z`);
    const end = new Date(`${to}T00:00:00Z`);

    while (current <= end) {
        dates.push(current.toISOString().slice(0, 10));
        current.setUTCDate(current.getUTCDate() + 1);
    }

    return dates;
}

export async function findRevenueTrendByStoreAndRange({
    storeId,
    from,
    to,
}: FindRevenueTrendByStoreAndRangeParams): Promise<RevenueTrendPoint[]> {
    const { startIso, endIso } = toDateRangeIsoBounds(from, to);

    const localDateExpr = sql<string>`
        to_char(${transactions.createdAt} AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD')
    `;

    const rows = await db
        .select({
            date: localDateExpr,
            grossRevenue: sql<number>`
                coalesce(sum(${transactions.totalAmount}), 0)::numeric
            `,
            transactionCount: sql<number>`count(*)::int`,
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
        .groupBy(localDateExpr)
        .orderBy(localDateExpr);

    const rowMap = new Map(
        rows.map((row) => [
            row.date,
            {
                grossRevenue: Number(row.grossRevenue ?? 0),
                transactionCount: Number(row.transactionCount ?? 0),
            },
        ]),
    );

    return generateDateStringsInRange(from, to).map((date) => {
        const found = rowMap.get(date);
        return {
            date,
            grossRevenue: found?.grossRevenue ?? 0,
            transactionCount: found?.transactionCount ?? 0,
        };
    });
}
