"use client";

import { ArrowDownWideNarrow, ArrowUpNarrowWide, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ReportDateRange, CashierSummaryRow } from "../types";
import { formatIDR } from "@/utils";
import { useCashierReport } from "../hooks/use-cashier-summary";
import { useState } from "react";

type CashierSort = "revenue-desc" | "revenue-asc" | "pcs-desc" | "pcs-asc";

export interface CashierSectionProps {
    storeSlug: string;
    dateRange: ReportDateRange;
    data?: CashierSummaryRow[];
    isLoading?: boolean;
}

const BAR_COLORS = [
    "bg-emerald-500",
    "bg-sky-500",
    "bg-violet-500",
    "bg-amber-500",
];

export function CashierSection({ storeSlug, dateRange }: CashierSectionProps) {
    const EMPTY_ROWS: CashierSummaryRow[] = [];

    const [sort, setSort] = useState<CashierSort>("revenue-desc");
    const [selectedKey, setSelectedKey] = useState<string | null>(null);

    const [sortBy, sortOrder] = sort.split("-") as [
        "revenue" | "pcs",
        "asc" | "desc",
    ];

    const { data: queryData, isLoading } = useCashierReport({
        storeSlug,
        dateRange,
    });

    const rows = queryData ?? EMPTY_ROWS;

    const totalRevenue = rows.reduce((acc, item) => acc + item.grossRevenue, 0);

    const sortedRows = [...rows].sort((a, b) => {
        const aVal = sortBy === "revenue" ? a.grossRevenue : a.pcsSold;
        const bVal = sortBy === "revenue" ? b.grossRevenue : b.pcsSold;
        return sortOrder === "desc" ? bVal - aVal : aVal - bVal;
    });

    function handleSort(field: "revenue" | "pcs") {
        const nextOrder =
            sortBy === field && sortOrder === "desc" ? "asc" : "desc";
        setSort(`${field}-${nextOrder}`);
    }
    return (
        <Card
            data-store-slug={storeSlug}
            data-date-from={dateRange.from}
            data-date-to={dateRange.to}
            className="overflow-hidden border-border/80 bg-card shadow-xs"
        >
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-sky-500 to-violet-500" />
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between space-y-0">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <Users className="size-4" aria-hidden="true" />
                        </div>
                        <CardTitle className="text-base font-semibold">
                            Ringkasan Kasir
                        </CardTitle>
                    </div>
                    {/* <CardDescription>
                        Periode {dateRange.from} s/d {dateRange.to} · Klik baris
                        untuk menyorot kasir.
                    </CardDescription> */}
                </div>

                <div className="flex items-center gap-1.5">
                    <Button
                        type="button"
                        variant={sortBy === "revenue" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => handleSort("revenue")}
                        className="gap-1 text-xs"
                    >
                        {sortBy === "revenue" && sortOrder === "asc" ? (
                            <ArrowUpNarrowWide
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        ) : (
                            <ArrowDownWideNarrow
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        )}
                        Omzet
                    </Button>
                    <Button
                        type="button"
                        variant={sortBy === "pcs" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => handleSort("pcs")}
                        className="gap-1 text-xs"
                    >
                        {sortBy === "pcs" && sortOrder === "asc" ? (
                            <ArrowUpNarrowWide
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        ) : (
                            <ArrowDownWideNarrow
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        )}
                        Terjual
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Kasir</TableHead>
                            <TableHead className="text-right">
                                Terjual
                            </TableHead>
                            <TableHead className="text-right">
                                Total Omzet
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="py-8 text-center text-sm text-muted-foreground"
                                >
                                    Memuat data kasir...
                                </TableCell>
                            </TableRow>
                        ) : sortedRows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="py-8 text-center text-sm text-muted-foreground"
                                >
                                    Tidak ada transaksi pada rentang tanggal
                                    ini.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedRows.map((row, idx) => {
                                const sharePct =
                                    totalRevenue > 0
                                        ? Math.round(
                                              (row.grossRevenue /
                                                  totalRevenue) *
                                                  100,
                                          )
                                        : 0;
                                const isSelected =
                                    selectedKey === row.cashierKey;
                                const barClass =
                                    BAR_COLORS[idx % BAR_COLORS.length];

                                return (
                                    <TableRow
                                        key={row.cashierKey}
                                        onClick={() =>
                                            setSelectedKey(
                                                isSelected
                                                    ? null
                                                    : row.cashierKey,
                                            )
                                        }
                                        className={`cursor-pointer transition-colors ${
                                            isSelected
                                                ? "bg-muted/80"
                                                : "hover:bg-muted/40"
                                        }`}
                                    >
                                        <TableCell className="space-y-1.5 py-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-medium text-foreground">
                                                    {row.cashierName}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    · {row.transactionCount} trx
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                                                        style={{
                                                            width: `${sharePct}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-[11px] tabular-nums text-muted-foreground">
                                                    {sharePct}%
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-medium tabular-nums">
                                            {row.pcsSold} pcs
                                        </TableCell>
                                        <TableCell className="text-right font-semibold tabular-nums text-foreground">
                                            {formatIDR(row.grossRevenue)}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
