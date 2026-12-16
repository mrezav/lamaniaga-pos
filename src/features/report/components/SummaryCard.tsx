"use client";

import * as React from "react";
import { Banknote, BoxIcon, Coins, HandCoins, ShoppingBag } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/utils/currency";
import type { ReportDateRange, ReportSummaryData } from "../types";
import { useReportSummary } from "../hooks/use-report-summary";

interface SummaryCardProps {
    storeSlug: string;
    dateRange: ReportDateRange;
}

type MetricCardId = "omzet" | "cashin" | "transaction" | "productsold";

interface MetricCardConfig {
    id: MetricCardId;
    label: string;
    heroTileClass: string;
    activeBorderClass: string;
    tagClass: string;
    icon: React.ComponentType<{ className?: string }>;
}

interface MetricCardItem extends MetricCardConfig {
    value: string;
    subValue: string;
}

const METRIC_CARD_CONFIGS: MetricCardConfig[] = [
    {
        id: "omzet",
        label: "Total Omzet",
        heroTileClass:
            "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 dark:bg-emerald-500 dark:text-slate-950",
        activeBorderClass: "border-emerald-500 bg-emerald-500/[0.04]",
        tagClass:
            "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
        icon: Banknote,
    },
    {
        id: "cashin",
        label: "Uang Masuk",
        heroTileClass:
            "bg-sky-600 text-white shadow-sm shadow-sky-600/25 dark:bg-sky-500 dark:text-slate-950",
        activeBorderClass: "border-sky-500 bg-sky-500/[0.04]",
        tagClass:
            "bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
        icon: HandCoins,
    },
    // {
    //     id: "average",
    //     label: "Rata-rata Transaksi",

    //     heroTileClass:
    //         "bg-teal-600 text-white shadow-sm shadow-teal-600/25 dark:bg-teal-500 dark:text-slate-950",
    //     activeBorderClass: "border-teal-500 bg-teal-500/[0.04]",
    //     tagClass:
    //         "bg-teal-500/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300",
    //     icon: Coins,
    // },
    {
        id: "transaction",
        label: "Jumlah Transaksi",
        heroTileClass:
            "bg-amber-500 text-white shadow-sm shadow-amber-600/25 dark:bg-fuchsia-500 dark:text-slate-950",
        activeBorderClass: "border-amber-500 bg-amber-500/[0.04]",
        tagClass:
            "bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
        icon: ShoppingBag,
    },
    {
        id: "productsold",
        label: "Produk Terjual",
        heroTileClass:
            "bg-fuchsia-600 text-white shadow-sm shadow-fuchsia-600/25 dark:bg-fuchsia-500 dark:text-slate-950",
        activeBorderClass: "border-fuchsia-500 bg-fuchsia-500/[0.04]",
        tagClass:
            "bg-fuchsia-500/10 text-fuchsia-700 dark:bg-fuchsia-400/15 dark:text-fuchsia-300",
        icon: BoxIcon,
    },
];

function mapSummaryToCards(data?: ReportSummaryData): MetricCardItem[] {
    const metricsById: Record<
        MetricCardId,
        { value: string; subValue: string }
    > = {
        omzet: {
            value: data
                ? `Rp ${formatCurrency(String(data.totalRevenue), "id-ID")}`
                : "—",
            subValue: data
                ? `Total Nominal Transaksi`
                : "Memuat rincian transaksi...",
        },
        cashin: {
            value: data
                ? `Rp ${formatCurrency(String(data.totalCashIn), "id-ID")}`
                : "—",
            subValue: data
                ? `Nota baru Rp ${formatCurrency(String(data.cashInFromCurrentRange), "id-ID")} ·  lama Rp ${formatCurrency(String(data.cashInFromPreviousRange), "id-ID")}`
                : "Memuat rincian uang masuk...",
        },
        transaction: {
            value: data
                ? `${formatCurrency(String(data.totalTransactionsCount), "id-ID")} Transaksi`
                : "—",
            subValue: data
                ? `${data.cashTransactionsCount} Tunai · ${data.installmentTransactionsCount} Cicilan`
                : "Memuat jumlah transaksi...",
        },
        // average: {
        //     value: data
        //         ? `Rp ${formatCurrency(String(data.averageTransactionAmount), "id-ID")}`
        //         : "—",
        //     subValue: "Nilai Rata-rata / Transaksi",
        // },
        productsold: {
            value: data ? `${String(data.totalProductsSold)} Produk` : "—",
            subValue: "Jumlah Produk Terjual",
        },
    };

    return METRIC_CARD_CONFIGS.map((config) => ({
        ...config,
        ...metricsById[config.id],
    }));
}
export function SummaryCard({ storeSlug, dateRange }: SummaryCardProps) {
    const [focusedId, setFocusedId] = React.useState<MetricCardId>("omzet");
    const { data, isPending, isError, error, refetch } = useReportSummary(
        storeSlug,
        dateRange,
    );

    const cards = React.useMemo(() => mapSummaryToCards(data), [data]);

    if (isError) {
        return (
            <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/60 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
                <span>
                    Gagal memuat ringkasan laporan:{" "}
                    {error instanceof Error
                        ? error.message
                        : "Terjadi kesalahan."}
                </span>
                <button
                    type="button"
                    onClick={() => refetch()}
                    className="w-fit rounded-xl border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                    Coba lagi
                </button>
            </div>
        );
    }

    return (
        <section
            aria-label={`Ringkasan Transaksi - ${storeSlug}`}
            data-store-slug={storeSlug}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
            {cards.map((card) => {
                const Icon = card.icon;
                const isFocused = focusedId === card.id;
                const showSkeleton = isPending && !data;

                return (
                    <Card
                        key={card.id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isFocused}
                        onClick={() => setFocusedId(card.id)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setFocusedId(card.id);
                            }
                        }}
                        className={`group cursor-pointer rounded-xl border transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isFocused
                                ? `${card.activeBorderClass} shadow-md`
                                : "border-border/70 bg-card hover:border-border hover:shadow-sm"
                        }`}
                    >
                        <CardContent className="flex h-full flex-col justify-between gap-4 px-4 py-2">
                            <div className="flex items-start justify-between gap-3">
                                <span
                                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${card.tagClass}`}
                                >
                                    {card.label}
                                </span>

                                <div
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3 ${card.heroTileClass}`}
                                >
                                    <Icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                {showSkeleton ? (
                                    <>
                                        <div className="h-8 w-32 animate-pulse rounded-lg bg-muted" />
                                        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                                    </>
                                ) : (
                                    <>
                                        <div className="text-xl font-extrabold tracking-tight tabular-nums text-foreground">
                                            {card.value}
                                        </div>
                                        <p className="text-xs text-muted-foreground tabular-nums">
                                            {card.subValue}
                                        </p>
                                    </>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </section>
    );
}
