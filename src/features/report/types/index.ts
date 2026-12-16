export type ReportPreset = "today" | "7d" | "30d" | "this_month" | "custom";
export interface ReportDateRange {
    preset: ReportPreset;
    from: string; /** Format YYYY-MM-DD sesuai tanggal lokal/toko */
    to: string;
}

export interface ReportSummaryData {
    totalRevenue: number;
    totalCashIn: number;
    cashInFromCurrentRange: number;
    cashInFromPreviousRange: number;
    cashTransactionsCount: number;
    installmentTransactionsCount: number;
    totalTransactionsCount: number;
    averageTransactionAmount: number;
    totalProductsSold: number;
}

export type ReportSortKey = "revenue" | "pcs";
export type ReportSortDirection = "desc" | "asc";

export interface CashierSummaryRow {
    cashierKey: string;
    cashierName: string;
    userId: string | null;
    transactionCount: number;
    pcsSold: number;
    grossRevenue: number;
}

export interface CategorySummaryRow {
    categoryKey: string;
    categoryId: string | null;
    categoryName: string;
    pcsSold: number;
    grossRevenue: number;
}

export interface TopProductRow {
    id: string;
    productName: string;
    pcsSold: number;
    grossRevenue: number;
}

export interface RevenueTrendPoint {
    date: string; // YYYY-MM-DD
    grossRevenue: number;
    transactionCount: number;
}
