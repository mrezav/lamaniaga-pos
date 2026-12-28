"use client";

import * as React from "react";
import { Wallet } from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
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

export interface PaymentMethodItem {
    key: string;
    label: string;
    amount: number;
    count: number;
    color: string;
}

export interface PaymentStatusItem {
    key: string;
    label: string;
    amount: number;
    count: number;
    color: string;
}

export interface ChartKomposisiPembayaranProps {
    storeSlug: string;
    dateRange: ReportDateRange;
    methodsData?: PaymentMethodItem[];
    statusesData?: PaymentStatusItem[];
}

type ViewMode = "method" | "status";

const STATIC_PAYMENT_METHODS: PaymentMethodItem[] = [
    {
        key: "cash",
        label: "Tunai",
        amount: 5850000,
        count: 112,
        color: "#10b981",
    },
    {
        key: "qris",
        label: "QRIS",
        amount: 4320000,
        count: 78,
        color: "#0ea5e9",
    },
    {
        key: "transfer",
        label: "Transfer Bank",
        amount: 2480000,
        count: 24,
        color: "#8b5cf6",
    },
    {
        key: "ewallet",
        label: "E-Wallet",
        amount: 1290000,
        count: 26,
        color: "#f59e0b",
    },
];

const STATIC_PAYMENT_STATUSES: PaymentStatusItem[] = [
    {
        key: "paid",
        label: "Lunas (Paid)",
        amount: 11240000,
        count: 198,
        color: "#10b981",
    },
    {
        key: "partial",
        label: "Cicilan / DP (Partial)",
        amount: 1920000,
        count: 27,
        color: "#f59e0b",
    },
    {
        key: "unpaid",
        label: "Belum Bayar (Unpaid)",
        amount: 780000,
        count: 15,
        color: "#f43f5e",
    },
];

const chartConfig = {
    amount: {
        label: "Nominal",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig;

export function ChartPayment({
    storeSlug,
    dateRange,
    methodsData,
    statusesData,
}: ChartKomposisiPembayaranProps) {
    const [mode, setMode] = React.useState<ViewMode>("method");

    const methodItems = React.useMemo(
        () => methodsData ?? STATIC_PAYMENT_METHODS,
        [methodsData],
    );

    const statusItems = React.useMemo(
        () => statusesData ?? STATIC_PAYMENT_STATUSES,
        [statusesData],
    );

    const activeItems = mode === "method" ? methodItems : statusItems;

    const totalAmount = React.useMemo(
        () => activeItems.reduce((acc, item) => acc + item.amount, 0),
        [activeItems],
    );

    return (
        <Card
            data-store-slug={storeSlug}
            data-date-from={dateRange.from}
            data-date-to={dateRange.to}
            className="overflow-hidden border-border/80 bg-card shadow-xs"
        >
            <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500" />

            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between space-y-0">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                            <Wallet className="size-4" aria-hidden="true" />
                        </div>
                        <CardTitle className="text-base font-semibold">
                            Komposisi Pembayaran
                        </CardTitle>
                    </div>
                    <CardDescription>
                        Periode {dateRange.from} s/d {dateRange.to} ·{" "}
                        {mode === "method"
                            ? "Distribusi metode bayar"
                            : "Status pelunasan & cicilan"}
                        .
                    </CardDescription>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
                    <Button
                        type="button"
                        variant={mode === "method" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setMode("method")}
                        className="h-7 px-2.5 text-xs"
                    >
                        Metode
                    </Button>
                    <Button
                        type="button"
                        variant={mode === "status" ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setMode("status")}
                        className="h-7 px-2.5 text-xs"
                    >
                        Status
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {mode === "method" ? (
                    <ChartContainer
                        config={chartConfig}
                        className="mx-auto h-[230px] w-full max-w-[280px]"
                    >
                        <PieChart>
                            <ChartTooltip
                                content={
                                    <ChartTooltipContent
                                        formatter={(value, _name, item) => {
                                            const nominal = Number(value ?? 0);
                                            const payload = item.payload as
                                                | PaymentMethodItem
                                                | undefined;
                                            const pct =
                                                totalAmount > 0
                                                    ? Math.round(
                                                          (nominal /
                                                              totalAmount) *
                                                              100,
                                                      )
                                                    : 0;

                                            return (
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-semibold tabular-nums">
                                                        {formatIDR(nominal)} (
                                                        {pct}%)
                                                    </span>
                                                    {typeof payload?.count ===
                                                        "number" && (
                                                        <span className="text-xs text-muted-foreground tabular-nums">
                                                            {payload.count}{" "}
                                                            transaksi
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        }}
                                    />
                                }
                            />

                            <Pie
                                data={methodItems}
                                dataKey="amount"
                                nameKey="label"
                                innerRadius={58}
                                outerRadius={88}
                                paddingAngle={3}
                            >
                                {methodItems.map((entry) => (
                                    <Cell
                                        key={entry.key}
                                        fill={entry.color}
                                        stroke="transparent"
                                    />
                                ))}
                            </Pie>
                        </PieChart>
                    </ChartContainer>
                ) : (
                    <ChartContainer
                        config={chartConfig}
                        className="h-[230px] w-full"
                    >
                        <BarChart
                            accessibilityLayer
                            data={statusItems}
                            margin={{ top: 8, right: 12, bottom: 4, left: 8 }}
                        >
                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                            />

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
                                width={64}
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
                                cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
                                content={
                                    <ChartTooltipContent
                                        formatter={(value, _name, item) => {
                                            const nominal = Number(value ?? 0);
                                            const payload = item.payload as
                                                | PaymentStatusItem
                                                | undefined;
                                            return (
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-semibold tabular-nums">
                                                        {formatIDR(nominal)}
                                                    </span>
                                                    {typeof payload?.count ===
                                                        "number" && (
                                                        <span className="text-xs text-muted-foreground tabular-nums">
                                                            {payload.count} nota
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        }}
                                    />
                                }
                            />

                            <Bar
                                dataKey="amount"
                                radius={[6, 6, 0, 0]}
                                barSize={36}
                            >
                                {statusItems.map((entry) => (
                                    <Cell key={entry.key} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                )}

                <div className="space-y-2 border-t pt-3">
                    {activeItems.map((item) => {
                        const pct =
                            totalAmount > 0
                                ? Math.round((item.amount / totalAmount) * 100)
                                : 0;

                        return (
                            <div
                                key={item.key}
                                className="flex items-center justify-between gap-2 text-xs"
                            >
                                <div className="flex items-center gap-2 min-w-0">
                                    <span
                                        className="size-2.5 shrink-0 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="truncate font-medium text-foreground">
                                        {item.label}
                                    </span>
                                    <span className="shrink-0 tabular-nums text-muted-foreground">
                                        ({pct}%)
                                    </span>
                                </div>
                                <span className="shrink-0 font-semibold tabular-nums text-foreground">
                                    {formatIDR(item.amount)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
