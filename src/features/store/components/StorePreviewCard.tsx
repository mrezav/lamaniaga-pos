"use client";

import { useState } from "react";
import { Check, Copy, Globe } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface StorePreviewCardProps {
    name?: string | null;
    phoneNumber?: string | null;
    address?: string | null;
    bannerUrl?: string | null;
    logoUrl?: string | null;
    isActive?: boolean;
    timezone?: string | null;
    currencyCode?: string | null;
    joinCode?: string | null;
    showJoinCode?: boolean; /** Opsional: tampilkan/sembunyikan baris copy kode bergabung */
    className?: string; /** Opsional: override className untuk Card (misal sticky/top) */
}
export function StorePreviewCard({
    name,
    phoneNumber,
    address,
    bannerUrl,
    logoUrl,
    isActive = true,
    timezone,
    currencyCode,
    joinCode,
    showJoinCode = true,
    className,
}: StorePreviewCardProps) {
    const [copied, setCopied] = useState(false);

    const handleCopyCode = async () => {
        if (!joinCode) return;

        try {
            await navigator.clipboard.writeText(joinCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const metaLabel = [timezone, currencyCode ? `(${currencyCode})` : null]
        .filter(Boolean)
        .join(" ");

    return (
        <Card
            className={cn(
                "overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm dark:shadow-black/20 py-0 gap-0 transition-shadow hover:shadow-md dark:hover:shadow-black/30",
                className,
            )}
        >
            {/* Banner */}
            <div className="relative h-32 w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
                {bannerUrl ? (
                    <>
                        <img
                            src={bannerUrl}
                            alt={`Banner ${name || "toko"}`}
                            className="block h-full w-full object-cover object-center"
                        />
                        {/* Gradient scrim agar banner menyatu halus dengan card di light/dark mode & badge tetap terbaca */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15 dark:from-slate-900/90 dark:via-slate-900/20 dark:to-black/30" />
                    </>
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400 dark:text-slate-500">
                        Preview Banner
                    </div>
                )}

                {/* Garis pemisah halus di dasar banner */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-black/5 dark:bg-white/10" />

                <Badge
                    variant={isActive ? "default" : "destructive"}
                    className={cn(
                        "absolute right-3 top-3 border shadow-sm backdrop-blur-md text-[11px] font-semibold px-2.5 py-0.5",
                        isActive
                            ? "bg-emerald-500/90 text-white border-emerald-400/50 dark:bg-emerald-500/80 dark:border-emerald-400/40"
                            : "bg-red-500/90 text-white border-red-400/50",
                    )}
                >
                    <span
                        className={cn(
                            "mr-1.5 inline-block h-1.5 w-1.5 rounded-full",
                            isActive ? "bg-white animate-pulse" : "bg-red-100",
                        )}
                    />
                    {isActive ? "Aktif" : "Nonaktif"}
                </Badge>
            </div>

            <CardContent className="px-5 pb-5 pt-0">
                {/* Identitas Toko (Logo overlap ke banner) */}
                <div className="relative z-10 -mt-7 flex items-end gap-3.5">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-white dark:border-slate-900 bg-white dark:bg-slate-800 shadow-md ring-1 ring-slate-200/70 dark:ring-slate-700/80">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={`Logo ${name || "toko"}`}
                                className="block h-full w-full object-cover object-center"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-slate-100 dark:bg-slate-800 text-xs font-bold tracking-wide text-slate-600 dark:text-slate-300">
                                POS
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1 pt-8">
                        <p className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 border-b border-slate-200/70 dark:border-slate-800 pb-0.5">
                            {name || "Nama Toko"}
                        </p>
                        {phoneNumber ? (
                            <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {phoneNumber}
                            </p>
                        ) : null}
                    </div>
                </div>

                {/* Metadata & Alamat */}
                <div className="mt-4 space-y-2.5 border-t border-slate-100 dark:border-slate-800 pt-3.5 text-xs text-slate-500 dark:text-slate-400">
                    {metaLabel ? (
                        <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-100/80 dark:bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                            <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                            <span>{metaLabel}</span>
                        </div>
                    ) : null}

                    <p className="line-clamp-2 leading-relaxed">
                        {address || "Alamat belum diisi"}
                    </p>

                    {showJoinCode ? (
                        <div className="flex gap-2 pt-1.5">
                            <Input
                                value={joinCode || "-"}
                                readOnly
                                aria-label="Kode bergabung toko"
                                className="h-9 rounded-lg border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/60 font-mono text-xs tracking-wider text-slate-800 dark:text-slate-200 focus-visible:ring-1"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleCopyCode}
                                disabled={!joinCode}
                                className="h-9 shrink-0 rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 px-3"
                            >
                                {copied ? (
                                    <>
                                        <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                                        Tersalin
                                    </>
                                ) : (
                                    <>
                                        <Copy className="mr-1.5 h-3.5 w-3.5" />
                                        Salin
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : null}
                </div>
            </CardContent>
        </Card>
    );
}
