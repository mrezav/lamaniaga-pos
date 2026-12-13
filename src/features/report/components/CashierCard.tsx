"use client";

import * as React from "react";
import {
    ArrowDownWideNarrow,
    ArrowUpNarrowWide,
    FolderKanban,
    LayoutGrid,
    Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ReportBreakdownProps {
    storeSlug: string;
}

type SortKey = "revenue" | "pcs";
type SortDirection = "desc" | "asc";
type ViewMode = "both" | "cashier" | "category";

interface CashierRow {
    id: string;
    name: string;
    role: "Owner" | "Manager" | "Kasir";
    transactionCount: number;
    pcsSold: number;
    grossRevenue: number;
    barClass: string;
}

interface CategoryRow {
    id: string;
    categoryName: string;
    pcsSold: number;
    grossRevenue: number;
    barClass: string;
}

const STATIC_CASHIER_ROWS: CashierRow[] = [
    {
        id: "c-1",
        name: "Rina Wijaya",
        role: "Kasir",
        transactionCount: 28,
        pcsSold: 68,
        grossRevenue: 2140000,
        barClass: "bg-emerald-500",
    },
    {
        id: "c-2",
        name: "Budi Santoso",
        role: "Manager",
        transactionCount: 21,
        pcsSold: 51,
        grossRevenue: 1685000,
        barClass: "bg-sky-500",
    },
    {
        id: "c-3",
        name: "Sari Kusuma",
        role: "Kasir",
        transactionCount: 13,
        pcsSold: 29,
        grossRevenue: 1025000,
        barClass: "bg-violet-500",
    },
];

const STATIC_CATEGORY_ROWS: CategoryRow[] = [
    {
        id: "cat-1",
        categoryName: "Minuman & Kopi",
        pcsSold: 74,
        grossRevenue: 2290000,
        barClass: "bg-amber-500",
    },
    {
        id: "cat-2",
        categoryName: "Makanan Berat",
        pcsSold: 38,
        grossRevenue: 1640000,
        barClass: "bg-rose-500",
    },
    {
        id: "cat-3",
        categoryName: "Camilan & Roti",
        pcsSold: 24,
        grossRevenue: 620000,
        barClass: "bg-teal-500",
    },
    {
        id: "cat-4",
        categoryName: "Produk Kemasan",
        pcsSold: 12,
        grossRevenue: 300000,
        barClass: "bg-indigo-500",
    },
];

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);
}

export function ReportCashierAndCategorySection({
    storeSlug,
}: ReportBreakdownProps) {
    const [viewMode, setViewMode] = React.useState<ViewMode>("both");
    const [sortKey, setSortKey] = React.useState<SortKey>("revenue");
    const [sortDir, setSortDir] = React.useState<SortDirection>("desc");
    const [selectedCashierId, setSelectedCashierId] = React.useState<
        string | null
    >(null);
    const [selectedCategoryId, setSelectedCategoryId] = React.useState<
        string | null
    >(null);

    const totalCashierRevenue = React.useMemo(
        () =>
            STATIC_CASHIER_ROWS.reduce(
                (acc, item) => acc + item.grossRevenue,
                0,
            ),
        [],
    );

    const totalCategoryRevenue = React.useMemo(
        () =>
            STATIC_CATEGORY_ROWS.reduce(
                (acc, item) => acc + item.grossRevenue,
                0,
            ),
        [],
    );

    const sortedCashiers = React.useMemo(() => {
        return [...STATIC_CASHIER_ROWS].sort((a, b) => {
            const aVal = sortKey === "revenue" ? a.grossRevenue : a.pcsSold;
            const bVal = sortKey === "revenue" ? b.grossRevenue : b.pcsSold;
            return sortDir === "desc" ? bVal - aVal : aVal - bVal;
        });
    }, [sortKey, sortDir]);

    const sortedCategories = React.useMemo(() => {
        return [...STATIC_CATEGORY_ROWS].sort((a, b) => {
            const aVal = sortKey === "revenue" ? a.grossRevenue : a.pcsSold;
            const bVal = sortKey === "revenue" ? b.grossRevenue : b.pcsSold;
            return sortDir === "desc" ? bVal - aVal : aVal - bVal;
        });
    }, [sortKey, sortDir]);

    function handleSort(key: SortKey) {
        if (sortKey === key) {
            setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
        } else {
            setSortKey(key);
            setSortDir("desc");
        }
    }

    return (
        <section
            aria-label={`Ringkasan Kasir dan Kategori - ${storeSlug}`}
            data-store-slug={storeSlug}
            className="space-y-4"
        >
            {/* Toolbar Kontrol Interaktif */}
            <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-gradient-to-r from-muted/50 via-card to-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between">
                <Tabs
                    value={viewMode}
                    onValueChange={(val) => setViewMode(val as ViewMode)}
                >
                    <TabsList className="bg-background/80">
                        <TabsTrigger value="both" className="gap-1.5">
                            <LayoutGrid
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Semua
                        </TabsTrigger>
                        <TabsTrigger value="cashier" className="gap-1.5">
                            <Users className="size-3.5" aria-hidden="true" />
                            Kasir
                        </TabsTrigger>
                        <TabsTrigger value="category" className="gap-1.5">
                            <FolderKanban
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Kategori
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant={sortKey === "revenue" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => handleSort("revenue")}
                        className="gap-1.5 text-xs"
                    >
                        {sortKey === "revenue" && sortDir === "asc" ? (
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
                        Urut Omzet
                    </Button>

                    <Button
                        type="button"
                        variant={sortKey === "pcs" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => handleSort("pcs")}
                        className="gap-1.5 text-xs"
                    >
                        {sortKey === "pcs" && sortDir === "asc" ? (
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
                        Urut Terjual (pcs)
                    </Button>
                </div>
            </div>

            {/* Konten Kartu */}
            <div
                className={`grid grid-cols-1 gap-6 ${
                    viewMode === "both" ? "lg:grid-cols-2" : "grid-cols-1"
                }`}
            >
                {/* 1. Ringkasan Kasir / Staf */}
                {(viewMode === "both" || viewMode === "cashier") && (
                    <Card className="overflow-hidden border-border/80 bg-card shadow-xs">
                        <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-sky-500 to-violet-500" />
                        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                            <div className="space-y-1">
                                <CardTitle className="text-base font-semibold">
                                    Ringkasan Kasir / Staf
                                </CardTitle>
                                <CardDescription>
                                    Klik baris kasir untuk menyorot performa
                                    pada periode ini.
                                </CardDescription>
                            </div>
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <Users className="size-4" aria-hidden="true" />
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
                                    {sortedCashiers.map((row) => {
                                        const sharePct = Math.round(
                                            (row.grossRevenue /
                                                totalCashierRevenue) *
                                                100,
                                        );
                                        const isSelected =
                                            selectedCashierId === row.id;

                                        return (
                                            <TableRow
                                                key={row.id}
                                                onClick={() =>
                                                    setSelectedCashierId(
                                                        isSelected
                                                            ? null
                                                            : row.id,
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
                                                            {row.name}
                                                        </span>
                                                        <Badge
                                                            variant="outline"
                                                            className="border-border/80 text-[11px] font-normal"
                                                        >
                                                            {row.role}
                                                        </Badge>
                                                        <span className="text-xs text-muted-foreground">
                                                            ·{" "}
                                                            {
                                                                row.transactionCount
                                                            }{" "}
                                                            trx
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
                                                            <div
                                                                className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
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
                                                    {formatRupiah(
                                                        row.grossRevenue,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* 2. Performa Kategori Produk */}
                {(viewMode === "both" || viewMode === "category") && (
                    <Card className="overflow-hidden border-border/80 bg-card shadow-xs">
                        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500" />
                        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                            <div className="space-y-1">
                                <CardTitle className="text-base font-semibold">
                                    Performa Kategori Produk
                                </CardTitle>
                                <CardDescription>
                                    Kontribusi jumlah terjual (`pcs`) dan omzet
                                    per kategori.
                                </CardDescription>
                            </div>
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <FolderKanban
                                    className="size-4"
                                    aria-hidden="true"
                                />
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
                                    {sortedCategories.map((row) => {
                                        const sharePct = Math.round(
                                            (row.grossRevenue /
                                                totalCategoryRevenue) *
                                                100,
                                        );
                                        const isSelected =
                                            selectedCategoryId === row.id;

                                        return (
                                            <TableRow
                                                key={row.id}
                                                onClick={() =>
                                                    setSelectedCategoryId(
                                                        isSelected
                                                            ? null
                                                            : row.id,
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
                                                                className={`h-full rounded-full transition-all duration-300 ${row.barClass}`}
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
                                                    {formatRupiah(
                                                        row.grossRevenue,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </div>
        </section>
    );
}
