"use client";

import * as React from "react";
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

interface ChartProdukTerlarisProps {
    storeSlug: string;
}

interface TopProductItem {
    id: string;
    productName: string;
    pcsSold: number;
    grossRevenue: number;
}

const STATIC_TOP_PRODUCTS: TopProductItem[] = [
    {
        id: "p-1",
        productName: "Kopi Susu Gula Aren",
        pcsSold: 42,
        grossRevenue: 756000,
    },
    {
        id: "p-2",
        productName: "Nasi Ayam Geprek",
        pcsSold: 31,
        grossRevenue: 682000,
    },
    {
        id: "p-3",
        productName: "Es Teh Manis Jumbo",
        pcsSold: 29,
        grossRevenue: 203000,
    },
    {
        id: "p-4",
        productName: "Roti Bakar Coklat Keju",
        pcsSold: 24,
        grossRevenue: 384000,
    },
    {
        id: "p-5",
        productName: "Mie Goreng Spesial",
        pcsSold: 21,
        grossRevenue: 378000,
    },
    {
        id: "p-6",
        productName: "Americano Ice",
        pcsSold: 19,
        grossRevenue: 285000,
    },
    {
        id: "p-7",
        productName: "Kentang Goreng Original",
        pcsSold: 17,
        grossRevenue: 255000,
    },
    {
        id: "p-8",
        productName: "Matcha Latte",
        pcsSold: 15,
        grossRevenue: 330000,
    },
    {
        id: "p-9",
        productName: "Dimsum Ayam (4 pcs)",
        pcsSold: 13,
        grossRevenue: 234000,
    },
    {
        id: "p-10",
        productName: "Air Mineral Botol",
        pcsSold: 11,
        grossRevenue: 55000,
    },
];

const chartConfig = {
    pcsSold: {
        label: "Terjual (pcs)",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig;

function formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);
}

export function ChartProdukTerlaris({ storeSlug }: ChartProdukTerlarisProps) {
    const topTenData = React.useMemo(
        () => [...STATIC_TOP_PRODUCTS].slice(0, 10),
        [],
    );

    return (
        <Card
            data-store-slug={storeSlug}
            className="overflow-hidden border-border/80 bg-card shadow-xs"
        >
            <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">
                        10 Produk Terlaris
                    </CardTitle>
                    <CardDescription>
                        Urutan berdasarkan jumlah terjual (`pcs`) pada periode
                        terpilih.
                    </CardDescription>
                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <BarChart3 className="size-4" aria-hidden="true" />
                </div>
            </CardHeader>

            <CardContent>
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
                                        const revenue = item.payload
                                            ?.grossRevenue as
                                            | number
                                            | undefined;
                                        return (
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-medium tabular-nums">
                                                    {value} pcs terjual
                                                </span>
                                                {typeof revenue ===
                                                    "number" && (
                                                    <span className="text-xs text-muted-foreground tabular-nums">
                                                        Omzet:{" "}
                                                        {formatRupiah(revenue)}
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
                        />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
