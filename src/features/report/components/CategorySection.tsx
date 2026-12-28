"use client";

import { useState } from "react";
import {
    ArrowDownWideNarrow,
    ArrowUpNarrowWide,
    FolderKanban,
} from "lucide-react";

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
import { CategorySummaryRow, ReportDateRange } from "../types";
import { useCategoryReport } from "../hooks/use-category-summary";
import { formatIDR } from "@/utils";

type CategorySort = "revenue-desc" | "revenue-asc" | "pcs-desc" | "pcs-asc";

export interface CategorySectionProps {
    storeSlug: string;
    dateRange: ReportDateRange;
    data?: CategorySummaryRow[];
}

const BAR_COLORS = [
    "bg-amber-500",
    "bg-rose-500",
    "bg-teal-500",
    "bg-indigo-500",
];

const EMPTY_ROWS: CategorySummaryRow[] = [];

const FALLBACK_CATEGORY_ROWS: CategorySummaryRow[] = [
    {
        categoryKey: "cat-1",
        categoryId: "cat-1",
        categoryName: "Minuman & Kopi",
        pcsSold: 74,
        grossRevenue: 2290000,
    },
    {
        categoryKey: "cat-2",
        categoryId: "cat-2",
        categoryName: "Makanan Berat",
        pcsSold: 38,
        grossRevenue: 1640000,
    },
    {
        categoryKey: "cat-3",
        categoryId: "cat-3",
        categoryName: "Camilan & Roti",
        pcsSold: 24,
        grossRevenue: 620000,
    },
    {
        categoryKey: "cat-4",
        categoryId: "cat-4",
        categoryName: "Produk Kemasan",
        pcsSold: 12,
        grossRevenue: 300000,
    },
];

export function CategorySection({
    storeSlug,
    dateRange,
    data,
}: CategorySectionProps) {
    const [sort, setSort] = useState<CategorySort>("revenue-desc");
    const [selectedKey, setSelectedKey] = useState<string | null>(null);

    const [sortBy, sortOrder] = sort.split("-") as [
        "revenue" | "pcs",
        "asc" | "desc",
    ];

    // Ganti ke rows = queryData ?? EMPTY_ROWS setelah action & hook siap
    const {
        data: queryData,
        isLoading,
        isError,
        error,
    } = useCategoryReport({
        storeSlug,
        dateRange,
    });
    const rows = data ?? queryData ?? FALLBACK_CATEGORY_ROWS;
    void EMPTY_ROWS;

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
            <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500" />
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between space-y-0">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            <FolderKanban
                                className="size-4"
                                aria-hidden="true"
                            />
                        </div>
                        <CardTitle className="text-base font-semibold">
                            Performa Kategori Produk
                        </CardTitle>
                    </div>
                    {/* <CardDescription>
                        Periode {dateRange.from} s/d {dateRange.to} · Kontribusi
                        terjual dan omzet per kategori.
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
                            <TableHead>Kategori</TableHead>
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
                                    Memuat data kategori...
                                </TableCell>
                            </TableRow>
                        ) : isError ? (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="py-8 text-center text-sm text-destructive"
                                >
                                    {error instanceof Error
                                        ? error.message
                                        : "Gagal memuat data kategori."}
                                </TableCell>
                            </TableRow>
                        ) : sortedRows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="py-8 text-center text-sm text-muted-foreground"
                                >
                                    Tidak ada penjualan kategori pada rentang
                                    tanggal ini.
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
                                    selectedKey === row.categoryKey;
                                const barClass =
                                    BAR_COLORS[idx % BAR_COLORS.length];

                                return (
                                    <TableRow
                                        key={row.categoryKey}
                                        onClick={() =>
                                            setSelectedKey(
                                                isSelected
                                                    ? null
                                                    : row.categoryKey,
                                            )
                                        }
                                        className={`cursor-pointer transition-colors ${
                                            isSelected
                                                ? "bg-muted/80"
                                                : "hover:bg-muted/40"
                                        }`}
                                    >
                                        <TableCell className="space-y-1.5 py-3">
                                            <div className="font-medium text-foreground">
                                                {row.categoryName}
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
