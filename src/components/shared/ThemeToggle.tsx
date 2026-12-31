"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const isClient = React.useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false,
    );

    if (!isClient) {
        return (
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 h-9 w-[156px] animate-pulse" />
        );
    }

    const isDark = resolvedTheme === "dark";

    return (
        <div
            role="group"
            aria-label="Pilih tema tampilan"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
        >
            <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={!isDark}
                className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                    !isDark
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
                )}
            >
                <Sun
                    className={cn("w-3.5 h-3.5", !isDark && "text-amber-500")}
                />
                <span>Light</span>
            </button>

            <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={isDark}
                className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                    isDark
                        ? "bg-slate-900 text-slate-100 shadow-sm"
                        : "text-slate-500 hover:text-slate-700",
                )}
            >
                <Moon
                    className={cn("w-3.5 h-3.5", isDark && "text-blue-400")}
                />
                <span>Dark</span>
            </button>
        </div>
    );
}
