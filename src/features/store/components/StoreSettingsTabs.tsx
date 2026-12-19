// src/features/store/components/StoreSettingsTabs.tsx
"use client";

import { useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Loader2,
    Receipt,
    ShoppingBag,
    Store,
} from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { StoreProfileTab } from "./StoreProfileTab";
import { StoreInvoiceTaxTab } from "./StoreInvoiceTaxTab";
import { StorePosRulesTab } from "./StorePosRulesTab";
import type { StoreAndSettings } from "../types/store-settings";
import { useStoreSettings } from "../hooks/use-store-settings";

interface StoreSettingsTabsProps {
    storeSlug: string;
    initialData?: StoreAndSettings;
}

export function StoreSettingsTabs({
    storeSlug,
    initialData,
}: StoreSettingsTabsProps) {
    const [feedback, setFeedback] = useState<string | null>(null);

    const { data, isLoading, isError, error } = useStoreSettings(storeSlug, {
        initialData,
    });

    // const handleSaveSection = async (
    //     payload: SaveStoreSettingsSectionPayload,
    // ) => {
    //     // Nantinya bagian ini memanggil mutation hook (useUpdateStoreSettings)
    //     // yang otomatis melakukan queryClient.invalidateQueries({ queryKey: storeSettingsKeys.detail(storeSlug) })
    //     await new Promise((resolve) => setTimeout(resolve, 600));

    //     const labelMap: Record<
    //         SaveStoreSettingsSectionPayload["section"],
    //         string
    //     > = {
    //         profile: "Profil & Operasional",
    //         invoice_tax: "Pajak & Invoice",
    //         pos_rules: "Kasir & Keranjang",
    //     };

    //     setFeedback(
    //         `Pengaturan ${labelMap[payload.section]} berhasil diperbarui.`,
    //     );
    // };

    if (isLoading && !data) {
        return (
            <div className="flex min-h-[240px] items-center justify-center rounded-2xl border bg-card">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memuat pengaturan toko...</span>
                </div>
            </div>
        );
    }

    if (isError || !data) {
        return (
            <div className="flex items-center gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                    {error instanceof Error
                        ? error.message
                        : "Gagal memuat pengaturan toko."}
                </span>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 space-y-5 sm:space-y-6">
            {feedback && (
                <div className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200 sm:items-center sm:text-sm">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                        </span>
                        <span>{feedback}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        className="shrink-0 rounded-md px-2 py-1 text-xs text-emerald-700 transition hover:bg-emerald-500/15 dark:text-emerald-300"
                    >
                        Tutup
                    </button>
                </div>
            )}

            <Tabs
                defaultValue="profile"
                className="w-full min-w-0 space-y-5 sm:space-y-6"
            >
                <div className="w-full overflow-x-auto pb-1 sm:overflow-visible sm:pb-0">
                    <TabsList className="flex h-auto w-full min-w-[540px] items-center gap-2 bg-transparent p-0 sm:min-w-0">
                        <TabsTrigger
                            value="profile"
                            className="group flex h-8 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border border-sky-500/25 bg-sky-500/10 px-4 py-2 text-xs font-medium text-sky-800 shadow-none ring-0 transition-colors hover:bg-sky-500/15 focus-visible:ring-0 data-[state=active]:!border-sky-600 data-[state=active]:!bg-sky-600 data-[state=active]:!text-white data-[state=active]:!shadow-none data-active:!border-sky-600 data-active:!bg-sky-600 data-active:!text-white data-active:!shadow-none dark:text-sky-300 sm:px-5 sm:text-sm"
                        >
                            <Store className="h-3 w-3 shrink-0 text-sky-600 transition-colors group-data-[state=active]:!text-white group-data-active:!text-white dark:text-sky-400" />
                            <span>Profil &amp; Operasional</span>
                        </TabsTrigger>

                        <TabsTrigger
                            value="invoice-tax"
                            className="group flex h-8 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-800 shadow-none ring-0 transition-colors hover:bg-emerald-500/15 focus-visible:ring-0 data-[state=active]:!border-emerald-600 data-[state=active]:!bg-emerald-600 data-[state=active]:!text-white data-[state=active]:!shadow-none data-active:!border-emerald-600 data-active:!bg-emerald-600 data-active:!text-white data-active:!shadow-none dark:text-emerald-300 sm:px-5 sm:text-sm"
                        >
                            <Receipt className="h-3 w-3 shrink-0 text-emerald-600 transition-colors group-data-[state=active]:!text-white group-data-active:!text-white dark:text-emerald-400" />
                            <span>Pajak &amp; Invoice</span>
                        </TabsTrigger>

                        <TabsTrigger
                            value="pos-rules"
                            className="group flex h-8 flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-800 shadow-none ring-0 transition-colors hover:bg-violet-500/15 focus-visible:ring-0 data-[state=active]:!border-violet-600 data-[state=active]:!bg-violet-600 data-[state=active]:!text-white data-[state=active]:!shadow-none data-active:!border-violet-600 data-active:!bg-violet-600 data-active:!text-white data-active:!shadow-none dark:text-violet-300 sm:px-5 sm:text-sm"
                        >
                            <ShoppingBag className="h-3 w-3 shrink-0 text-violet-600 transition-colors group-data-[state=active]:!text-white group-data-active:!text-white dark:text-violet-400" />
                            <span>Kasir &amp; Keranjang</span>
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent
                    value="profile"
                    className="mt-0 min-w-0 focus-visible:outline-none"
                >
                    <StoreProfileTab storeSlug={storeSlug} data={data} />
                </TabsContent>

                <TabsContent
                    value="invoice-tax"
                    className="mt-0 min-w-0 focus-visible:outline-none"
                >
                    <StoreInvoiceTaxTab data={data} />
                </TabsContent>

                {/* <TabsContent
                    value="pos-rules"
                    className="mt-0 min-w-0 focus-visible:outline-none"
                >
                    <StorePosRulesTab data={data} />
                </TabsContent> */}
            </Tabs>
        </div>
    );
}
