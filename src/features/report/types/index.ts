export type ReportPreset = "today" | "7d" | "30d" | "this_month" | "custom";
export interface ReportDateRange {
    preset: ReportPreset;
    from: string; /** Format YYYY-MM-DD sesuai tanggal lokal/toko */
    to: string;
}

export interface ReportSummaryData {
    totalRevenue: number;
    totalCashIn: number;
    cashTransactionsCount: number;
    installmentTransactionsCount: number;
    totalTransactionsCount: number;
    averageTransactionAmount: number;
    totalProductsSold: number;
}
