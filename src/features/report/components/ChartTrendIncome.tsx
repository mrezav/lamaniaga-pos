"use client";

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
import { Skeleton } from "@/components/ui/skeleton";
import type { ReportDateRange, RevenueTrendPoint } from "../types";
import { formatDate, formatIDR, formatters } from "@/utils";
import { useRevenueTrend } from "../hooks/use-trend-income";

export interface ChartTrendIncomeProps {
    storeSlug: string;
    dateRange: ReportDateRange;
}

const chartConfig = {
    grossRevenue: {
        label: "Omzet Harian",
        color: "var(--chart-2)",
    },
} satisfies ChartConfig;

export function ChartTrendIncome({
    storeSlug,
    dateRange,
}: ChartTrendIncomeProps) {
    const {
        data: response,
        isLoading,
        isError,
    } = useRevenueTrend(storeSlug, dateRange);

    const isActionError = Boolean(response && !response.success);
    const chartData: RevenueTrendPoint[] =
        response?.success && Array.isArray(response.data) ? response.data : [];

    const errorMessage =
        response && !response.success && response.error
            ? response.error
            : "Gagal memuat data tren pendapatan.";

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
                        <p className="text-xs font-bold italic">
                            Periode:{" "}
                            {formatDate(dateRange.from, formatters.date)} s/d{" "}
                            {formatDate(dateRange.to, formatters.date)}
                        </p>
                    </CardDescription>
                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="size-4" aria-hidden="true" />
                </div>
            </CardHeader>

            <CardContent>
                {isLoading && chartData.length === 0 ? (
                    <Skeleton className="h-[300px] w-full" />
                ) : (isError || isActionError) && chartData.length === 0 ? (
                    <div className="flex h-[300px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
                        {errorMessage}
                    </div>
                ) : (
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

                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(value: string) =>
                                    formatDate(value, formatters.date)
                                }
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
                                            const point = payload?.[0]
                                                ?.payload as
                                                | RevenueTrendPoint
                                                | undefined;
                                            return point
                                                ? formatDate(
                                                      point.date,
                                                      formatters.date,
                                                  )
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
                                                        Omzet:{" "}
                                                        {formatIDR(revenue)}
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
                )}
            </CardContent>
        </Card>
    );
}
