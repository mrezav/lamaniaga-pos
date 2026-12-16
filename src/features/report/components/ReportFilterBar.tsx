"use client";

import { formatDate, formatters } from "@/utils";
import { ReportDateRange, ReportPreset } from "../types";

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
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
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
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                                }`}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>
                        Periode:{" "}
                        <strong className="font-semibold text-slate-700">
                            {formatDate(value.from, formatters.date)}
                        </strong>{" "}
                        s/d{" "}
                        <strong className="font-semibold text-slate-700">
                            {formatDate(value.to, formatters.date)}
                        </strong>
                    </span>
                    <button
                        type="button"
                        onClick={onReset}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 transition hover:bg-slate-100"
                    >
                        Reset
                    </button>
                </div>
            </div>

            {value.preset === "custom" && (
                <div className="flex flex-col gap-2 border-t border-slate-200/70 pt-3 sm:flex-row sm:items-end">
                    <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
                        Dari Tanggal
                        <input
                            type="date"
                            value={value.from}
                            onChange={(e) =>
                                onCustomRangeChange(e.target.value, value.to)
                            }
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                        />
                    </label>

                    <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
                        Sampai Tanggal
                        <input
                            type="date"
                            value={value.to}
                            onChange={(e) =>
                                onCustomRangeChange(value.from, e.target.value)
                            }
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
                        />
                    </label>

                    {isDateOrderInvalid && (
                        <p className="text-xs font-medium text-red-600 sm:pb-2">
                            Tanggal mulai tidak boleh melebihi tanggal akhir.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
