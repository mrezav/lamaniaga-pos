"use client";

import { useState } from "react";
import {
    getDateRangeByPreset,
    ReportDateRange,
    ReportPreset,
} from "@/utils/date";
import { ReportFilterBar } from "./ReportFilterBar";
import { SummaryCard } from "./SummaryCard";
import { CashierSection } from "./CashierSection";
import { CategorySection } from "./CategorySection";
import { TopProductChart } from "./ChartTopProduct";
import { ChartTrendIncome } from "./ChartTrendIncome";
import {
    StoreAndSettings,
    StoreSettings,
} from "@/features/store/types/store-settings";
import { DEFAULT_CURRENCY } from "@/types";

interface ReportsViewProps {
    storeSlug: string;
    settings: StoreSettings | null;
}

const DEFAULT_PRESET: Exclude<ReportPreset, "custom"> = "7d";

export function ReportsView({ storeSlug, settings }: ReportsViewProps) {
    const [dateRange, setDateRange] = useState<ReportDateRange>(() =>
        getDateRangeByPreset(DEFAULT_PRESET),
    );
    const currencyCode = settings?.currencyCode ?? DEFAULT_CURRENCY;

    const handlePresetChange = (preset: ReportPreset) => {
        if (preset === "custom") {
            setDateRange((prev) => ({
                ...prev,
                preset: "custom",
            }));
            return;
        }

        setDateRange(getDateRangeByPreset(preset));
    };

    const handleCustomRangeChange = (from: string, to: string) => {
        setDateRange((prev) => ({
            ...prev,
            preset: "custom",
            from,
            to,
        }));
    };

    const handleReset = () => {
        setDateRange(getDateRangeByPreset(DEFAULT_PRESET));
    };

    return (
        <div className="space-y-4 w-full">
            <div className="w-full space-y-6">
                <ReportFilterBar
                    value={dateRange}
                    onPresetChange={handlePresetChange}
                    onCustomRangeChange={handleCustomRangeChange}
                    onReset={handleReset}
                />

                {/* Teruskan dateRange ke masing-masing section */}
                <SummaryCard
                    storeSlug={storeSlug}
                    dateRange={dateRange}
                    currencyCode={currencyCode}
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <CashierSection
                        storeSlug={storeSlug}
                        dateRange={dateRange}
                    />
                    <CategorySection
                        storeSlug={storeSlug}
                        dateRange={dateRange}
                    />
                </div>
                <TopProductChart storeSlug={storeSlug} dateRange={dateRange} />
                <ChartTrendIncome storeSlug={storeSlug} dateRange={dateRange} />
                {/* <ChartPayment storeSlug={storeSlug} dateRange={dateRange} /> */}
            </div>
        </div>
    );
}
