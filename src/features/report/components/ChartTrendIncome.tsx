"use client";

import * as React from "react";
import { TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import type { ReportDateRange } from "@/features/report/types";
import { formatIDR } from "@/utils";

export interface RevenueTrendPoint {
    date: string; // YYYY-MM-DD
    label: string; // contoh: "08 Des"
    grossRevenue: number;
    transactionCount: number;
}

export interface ChartTrenPendapatanProps {
    storeSlug: string;
    dateRange: ReportDateRange;
    data?: RevenueTrendPoint[];
}

const STATIC_TREND_DATA: RevenueTrendPoint[] = [
    {
        date: "2026-12-08",
        label: "08 Des",
        grossRevenue: 1420000,
        transactionCount: 28,
    },
    {
        date: "2026-12-09",
        label: "09 Des",
        grossRevenue: 1680000,
        transactionCount: 34,
    },
    {
        date: "2026-12-10",
        label: "10 Des",
        grossRevenue: 1290000,
        transactionCount: 24,
    },
    {
        date: "2026-12-11",
        label: "11 Des",
        grossRevenue: 2150000,
        transactionCount: 41,
    },
    {
        date: "2026-12-12",
        label: "12 Des",
        grossRevenue: 2840000,
        transactionCount: 53,
    },
    {
        date: "2026-12-13",
        label: "13 Des",
        grossRevenue: 2610000,
        transactionCount: 49,
    },
    {
        date: "2026-12-14",
        label: "14 Des",
        grossRevenue: 1950000,
        transactionCount: 37,
    },
];

const chartConfig = {
    grossRevenue: {
        label: "Omzet Harian",
        color: "var(--chart-2)",
    },
} satisfies ChartConfig;

export function ChartTrendIncome({
    storeSlug,
    dateRange,
    data,
}: ChartTrenPendapatanProps) {
    const chartData = React.useMemo(() => data ?? STATIC_TREND_DATA, [data]);

    const totalRevenue = React.useMemo(
        () => chartData.reduce((acc, item) => acc + item.grossRevenue, 0),
        [chartData],
    );

    const totalTransactions = React.useMemo(
        () => chartData.reduce((acc, item) => acc + item.transactionCount, 0),
        [chartData],
    );

    return (
        <Card
            data-store-slug={storeSlug}
            data-date-from={dateRange.from}
            data-date-to={dateRange.to}
            className="overflow-hidden border-border/80 bg-card shadow-xs"
        >
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between space-y-0">
                <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">
                        Tren Pendapatan & Transaksi
                    </CardTitle>
                    <CardDescription>
                        Periode {dateRange.from} s/d {dateRange.to} ·{" "}
                        <span className="font-medium tabular-nums text-foreground">
                            {formatIDR(totalRevenue)}
                        </span>{" "}
                        dari{" "}
                        <span className="font-medium tabular-nums text-foreground">
                            {totalTransactions} transaksi
                        </span>
                        .
                    </CardDescription>
                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="size-4" aria-hidden="true" />
                </div>
            </CardHeader>

            <CardContent>
                <ChartContainer
                    config={chartConfig}
                    className="h-[300px] w-full"
                >
                    <AreaChart
                        accessibilityLayer
                        data={chartData}
                        margin={{ top: 8, right: 16, bottom: 4, left: 8 }}
                    >
                        <defs>
                            <linearGradient
                                id="fillGrossRevenue"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-grossRevenue)"
                                    stopOpacity={0.35}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-grossRevenue)"
                                    stopOpacity={0.02}
                                />
                            </linearGradient>
                        </defs>

                        <CartesianGrid vertical={false} strokeDasharray="3 3" />

                        <XAxis
                            dataKey="label"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            className="text-xs"
                        />

                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            width={72}
                            tickFormatter={(val: number) => {
                                if (val >= 1_000_000) {
                                    return `${(val / 1_000_000).toFixed(1).replace(/\.0$/, "")}jt`;
                                }
                                if (val >= 1_000) {
                                    return `${Math.round(val / 1_000)}rb`;
                                }
                                return `${val}`;
                            }}
                            className="text-xs tabular-nums"
                        />

                        <ChartTooltip
                            cursor={{ strokeDasharray: "3 3" }}
                            content={
                                <ChartTooltipContent
                                    labelFormatter={(_label, payload) => {
                                        const point = payload?.[0]?.payload as
                                            | RevenueTrendPoint
                                            | undefined;
                                        return point
                                            ? `${point.label} (${point.date})`
                                            : "";
                                    }}
                                    formatter={(value, _name, item) => {
                                        const revenue = Number(value ?? 0);
                                        const txCount = (
                                            item.payload as
                                                | RevenueTrendPoint
                                                | undefined
                                        )?.transactionCount;

                                        return (
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-semibold tabular-nums">
                                                    Omzet: {formatIDR(revenue)}
                                                </span>
                                                {typeof txCount ===
                                                    "number" && (
                                                    <span className="text-xs text-muted-foreground tabular-nums">
                                                        Transaksi: {txCount}{" "}
                                                        nota
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    }}
                                />
                            }
                        />

                        <Area
                            type="monotone"
                            dataKey="grossRevenue"
                            stroke="var(--color-grossRevenue)"
                            strokeWidth={2}
                            fill="url(#fillGrossRevenue)"
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
