"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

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
import { useTopProductsReport } from "@/features/report/hooks/use-top-product";
import type { ReportDateRange, TopProductRow } from "@/features/report/types";
import { formatDate, formatIDR, formatters } from "@/utils";

export interface ChartProdukTerlarisProps {
    storeSlug: string;
    dateRange: ReportDateRange;
    data?: TopProductRow[];
}

const EMPTY_ROWS: TopProductRow[] = [];

const chartConfig = {
    pcsSold: {
        label: "Terjual (pcs)",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig;

export function TopProductChart({
    storeSlug,
    dateRange,
    data,
}: ChartProdukTerlarisProps) {
    const [activeProductId, setActiveProductId] = useState<string | null>(null);

    const {
        data: queryData,
        isLoading,
        isError,
        error,
    } = useTopProductsReport({
        storeSlug,
        dateRange,
        limit: 10,
    });

    const rows = data ?? queryData ?? EMPTY_ROWS;
    const topTenData = rows.slice(0, 10);

    return (
        <Card
            data-store-slug={storeSlug}
            data-date-from={dateRange.from}
            data-date-to={dateRange.to}
            className="overflow-hidden border-border/80 bg-card shadow-xs"
        >
            <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">
                        10 Produk Terlaris
                    </CardTitle>
                    <CardDescription>
                        <p className="text-xs font-bold italic">
                            Periode:{" "}
                            {formatDate(dateRange.from, formatters.date)} s/d{" "}
                            {formatDate(dateRange.to, formatters.date)}
                        </p>
                    </CardDescription>
                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <BarChart3 className="size-4" aria-hidden="true" />
                </div>
            </CardHeader>

            <CardContent>
                {isLoading ? (
                    <div className="flex h-[340px] items-center justify-center text-sm text-muted-foreground">
                        Memuat data produk terlaris...
                    </div>
                ) : isError ? (
                    <div className="flex h-[340px] items-center justify-center text-sm text-destructive">
                        {error instanceof Error
                            ? error.message
                            : "Gagal memuat data produk terlaris."}
                    </div>
                ) : topTenData.length === 0 ? (
                    <div className="flex h-[340px] items-center justify-center text-sm text-muted-foreground">
                        Tidak ada produk terjual pada rentang tanggal ini.
                    </div>
                ) : (
                    <ChartContainer
                        config={chartConfig}
                        className="h-[340px] w-full"
                    >
                        <BarChart
                            accessibilityLayer
                            data={topTenData}
                            layout="vertical"
                            margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
                        >
                            <CartesianGrid
                                horizontal={false}
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                type="number"
                                dataKey="pcsSold"
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                            />

                            <YAxis
                                type="category"
                                dataKey="productName"
                                width={145}
                                tickLine={false}
                                axisLine={false}
                                className="text-xs"
                            />

                            <ChartTooltip
                                cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
                                content={
                                    <ChartTooltipContent
                                        formatter={(value, _name, item) => {
                                            const payload = item.payload as
                                                | TopProductRow
                                                | undefined;
                                            return (
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-medium tabular-nums">
                                                        {value} pcs terjual
                                                    </span>
                                                    {typeof payload?.grossRevenue ===
                                                        "number" && (
                                                        <span className="text-xs text-muted-foreground tabular-nums">
                                                            Omzet:{" "}
                                                            {formatIDR(
                                                                payload.grossRevenue,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        }}
                                    />
                                }
                            />

                            <Bar
                                dataKey="pcsSold"
                                fill="var(--color-pcsSold)"
                                radius={[0, 6, 6, 0]}
                                barSize={22}
                                className="cursor-pointer"
                                onClick={(barData) => {
                                    const clickedId = (
                                        barData?.payload as
                                            | TopProductRow
                                            | undefined
                                    )?.id;
                                    if (clickedId) {
                                        setActiveProductId((prev) =>
                                            prev === clickedId
                                                ? null
                                                : clickedId,
                                        );
                                    }
                                }}
                            />
                        </BarChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
}
