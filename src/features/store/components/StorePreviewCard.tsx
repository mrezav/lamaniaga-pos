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
                "overflow-hidden border-border bg-card py-0 gap-0",
                className,
            )}
        >
            {/* Banner */}
            <div className="relative h-28 w-full bg-muted">
                {bannerUrl ? (
                    <img
                        src={bannerUrl}
                        alt={`Banner ${name || "toko"}`}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        Preview Banner
                    </div>
                )}

                <Badge
                    variant={isActive ? "default" : "destructive"}
                    className="absolute right-3 top-3"
                >
                    {isActive ? "Aktif" : "Nonaktif"}
                </Badge>
            </div>

            <CardContent className="pt-4">
                {/* Identitas Toko */}
                <div className="flex items-start gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={`Logo ${name || "toko"}`}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-foreground">
                                POS
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-foreground">
                            {name || "Nama Toko"}
                        </p>
                        {phoneNumber ? (
                            <p className="truncate font-mono text-xs text-muted-foreground">
                                {phoneNumber}
                            </p>
                        ) : null}
                    </div>
                </div>

                {/* Metadata & Join Code */}
                <div className="mt-2 mb-2 space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    {metaLabel ? (
                        <div className="flex items-center gap-2">
                            <Globe className="h-3.5 w-3.5 shrink-0" />
                            <span>{metaLabel}</span>
                        </div>
                    ) : null}

                    <p className="line-clamp-2">
                        {address || "Alamat belum diisi"}
                    </p>

                    {showJoinCode ? (
                        <div className="flex gap-2 pt-1">
                            <Input
                                value={joinCode || "-"}
                                readOnly
                                aria-label="Kode bergabung toko"
                                className="border-border bg-muted font-mono text-foreground dark:border-border dark:bg-muted"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCopyCode}
                                disabled={!joinCode}
                                className="shrink-0 border-border bg-card text-foreground hover:bg-muted dark:border-border dark:bg-card dark:hover:bg-muted"
                            >
                                {copied ? (
                                    <>
                                        <Check className="mr-2 h-4 w-4 text-emerald-500" />
                                        Tersalin
                                    </>
                                ) : (
                                    <>
                                        <Copy className="mr-2 h-4 w-4" />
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
