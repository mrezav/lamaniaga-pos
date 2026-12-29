"use client";

import { formatDate, formatters, ReportDateRange, ReportPreset } from "@/utils";

interface ReportFilterBarProps {
    value: ReportDateRange;
    onPresetChange: (preset: ReportPreset) => void;
    onCustomRangeChange: (from: string, to: string) => void;
    onReset: () => void;
}

const PRESET_OPTIONS: { value: ReportPreset; label: string }[] = [
    { value: "today", label: "Hari ini" },
    { value: "7d", label: "7 Hari" },
    { value: "30d", label: "30 Hari" },
    { value: "this_month", label: "Bulan Ini" },
    { value: "custom", label: "Custom" },
];

export function ReportFilterBar({
    value,
    onPresetChange,
    onCustomRangeChange,
    onReset,
}: ReportFilterBarProps) {
    const isDateOrderInvalid = Boolean(
        value.from && value.to && value.from > value.to,
    );

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="Filter rentang waktu"
                >
                    {PRESET_OPTIONS.map((option) => {
                        const isActive = value.preset === option.value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => onPresetChange(option.value)}
                                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-xs"
                                        : "border border-border bg-card text-foreground hover:bg-muted"
                                }`}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>
                        Periode:{" "}
                        <strong className="font-semibold text-foreground">
                            {formatDate(value.from, formatters.date)}
                        </strong>{" "}
                        s/d{" "}
                        <strong className="font-semibold text-foreground">
                            {formatDate(value.to, formatters.date)}
                        </strong>
                    </span>
                    <button
                        type="button"
                        onClick={onReset}
                        className="rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                        Reset
                    </button>
                </div>
            </div>

            {value.preset === "custom" && (
                <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-end">
                    <label className="flex flex-col gap-1 text-xs font-medium text-foreground">
                        Dari Tanggal
                        <input
                            type="date"
                            value={value.from}
                            onChange={(e) =>
                                onCustomRangeChange(e.target.value, value.to)
                            }
                            className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                        />
                    </label>

                    <label className="flex flex-col gap-1 text-xs font-medium text-foreground">
                        Sampai Tanggal
                        <input
                            type="date"
                            value={value.to}
                            onChange={(e) =>
                                onCustomRangeChange(value.from, e.target.value)
                            }
                            className="rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                        />
                    </label>

                    {isDateOrderInvalid && (
                        <p className="text-xs font-medium text-destructive sm:pb-2">
                            Tanggal mulai tidak boleh melebihi tanggal akhir.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
