import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
    PaymentStatus,
    transactionItems,
    transactionPayments,
    transactions,
} from "@/db/schema";
import { toDateRangeIsoBounds } from "@/utils/date";
import { ReportSummaryData } from "../types";

interface FindReportSummaryParams {
    storeId: string;
    from: string;
    to: string;
}

export async function findReportSummaryByStoreAndRange({
    storeId,
    from,
    to,
}: FindReportSummaryParams): Promise<ReportSummaryData> {
    const { startIso, endIso } = toDateRangeIsoBounds(from, to);

    const txCondition = and(
        eq(transactions.storeId, storeId),
        ne(transactions.paymentStatus, PaymentStatus.CANCELLED),
        gte(transactions.createdAt, startIso),
        lte(transactions.createdAt, endIso),
    );

    // 1. Nilai penjualan & jumlah transaksi dari tabel transactions
    const [txStats] = await db
        .select({
            totalRevenue: sql<number>`
        coalesce(sum(${transactions.totalAmount}), 0)::numeric
      `,
            totalTransactionsCount: sql<number>`count(*)::int`,
            installmentTransactionsCount: sql<number>`
        count(*) filter (where ${transactions.isInstallment} = true)::int
      `,
            cashTransactionsCount: sql<number>`
        count(*) filter (where ${transactions.isInstallment} = false)::int
      `,
        })
        .from(transactions)
        .where(txCondition);

    // 2. Uang masuk nyata dari tabel transaction_payments dalam rentang pembayaran
    const [paymentStats] = await db
        .select({
            totalCashIn: sql<number>`
        coalesce(sum(${transactionPayments.amountPaid}), 0)::numeric
      `,
            cashInFromCurrentRange: sql<number>`
  coalesce(sum(${transactionPayments.amountPaid}) filter (
    where ${transactions.createdAt} >= ${startIso}
      and ${transactions.createdAt} <= ${endIso}
  ), 0)::numeric
`,
            cashInFromPreviousRange: sql<number>`
  coalesce(sum(${transactionPayments.amountPaid}) filter (
    where ${transactions.createdAt} < ${startIso}
  ), 0)::numeric
`,
        })
        .from(transactionPayments)
        .innerJoin(
            transactions,
            eq(transactionPayments.transactionId, transactions.id),
        )
        .where(
            and(
                eq(transactions.storeId, storeId),
                gte(transactionPayments.createdAt, startIso),
                lte(transactionPayments.createdAt, endIso),
            ),
        );

    // 3. Total produk terjual
    const [itemStats] = await db
        .select({
            totalProductsSold: sql<number>`
        coalesce(sum(${transactionItems.quantity}), 0)::int
      `,
        })
        .from(transactionItems)
        .innerJoin(
            transactions,
            eq(transactionItems.transactionId, transactions.id),
        )
        .where(txCondition);

    const totalRevenue = Number(txStats?.totalRevenue ?? 0);
    const totalCashIn = Number(paymentStats?.totalCashIn ?? 0);
    const cashInFromCurrentRange = Number(
        paymentStats?.cashInFromCurrentRange ?? 0,
    );
    const cashInFromPreviousRange = Number(
        paymentStats?.cashInFromPreviousRange ?? 0,
    );
    const totalTransactionsCount = Number(txStats?.totalTransactionsCount ?? 0);
    const installmentTransactionsCount = Number(
        txStats?.installmentTransactionsCount ?? 0,
    );
    const cashTransactionsCount = Number(txStats?.cashTransactionsCount ?? 0);
    const totalProductsSold = Number(itemStats?.totalProductsSold ?? 0);

    const averageTransactionAmount =
        totalTransactionsCount > 0
            ? Math.round(totalRevenue / totalTransactionsCount)
            : 0;

    return {
        totalRevenue,
        totalCashIn,
        cashInFromCurrentRange,
        cashInFromPreviousRange,
        cashTransactionsCount,
        installmentTransactionsCount,
        totalTransactionsCount,
        averageTransactionAmount,
        totalProductsSold,
    };
}
