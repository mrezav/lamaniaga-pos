"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToastStore } from "@/state/useToastStore";
import { Store, ArrowRight, Loader2 } from "lucide-react";
import { StoreRow } from "@/db/schema";
import { useStores } from "../hooks/use-stores";
import { setActiveStore } from "../actions/set-active-store";

export function StoreSelector() {
    const router = useRouter();
    const { showToast } = useToastStore();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const { getUserStoresQuery } = useStores();

    const data = getUserStoresQuery.data;
    const handleSelectStore = async (store: StoreRow) => {
        if (selectedId) return;
        setSelectedId(store.id);

        try {
            const result = await setActiveStore(store.id);
            if (!result.success) {
                throw new Error(result.error);
            }
            showToast(`Mengalihkan ke toko ${store.name}...`, "success");
            await router.push(`/stores/${store.slug}/dashboard`);
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Gagal masuk ke toko";
            showToast(message, "error");
            setSelectedId(null);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto py-2 px-4 space-y-10 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-1">
                {data?.map(({ store, member }) => {
                    // const isOwner = store.ownerId === userId;
                    const isLoading = selectedId === store.id;
                    const isAnyLoading = selectedId !== null;

                    return (
                        <div
                            key={store.id}
                            onClick={() =>
                                !isAnyLoading && handleSelectStore(store)
                            }
                            className={`group relative p-4 sm:p-5 bg-card text-card-foreground rounded-2xl sm:rounded-3xl border border-border shadow-sm transition-all duration-300 flex items-center justify-between gap-3 ${
                                isAnyLoading
                                    ? "opacity-60 cursor-not-allowed"
                                    : "cursor-pointer hover:shadow-xl hover:border-blue-500/40 dark:hover:border-blue-400/40 hover:-translate-y-0.5 active:scale-[0.99]"
                            }`}
                        >
                            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                                {/* Logo / Initials */}
                                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20 flex items-center justify-center shrink-0 overflow-hidden group-hover:scale-105 group-hover:bg-blue-500/15 transition-all duration-300">
                                    {store.logoUrl ? (
                                        <img
                                            src={store.logoUrl}
                                            alt={store.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <Store className="w-6 h-6 sm:w-7 sm:h-7" />
                                    )}
                                </div>

                                <div className="space-y-1.5 min-w-0">
                                    <h3 className="text-base sm:text-lg font-bold text-foreground truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {store.name}
                                    </h3>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="inline-flex items-center text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-1 ring-inset ring-blue-500/20 rounded-full">
                                            {member.role}
                                        </span>
                                        <span className="text-xs text-muted-foreground font-mono truncate">
                                            /{store.slug}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Indicator */}
                            <div className="shrink-0 pl-2">
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 animate-spin" />
                                ) : (
                                    <div className="w-9 h-9 rounded-full bg-muted border border-border flex items-center justify-center text-muted-foreground group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 dark:group-hover:bg-blue-500 dark:group-hover:border-blue-500 group-hover:translate-x-0.5 transition-all duration-300">
                                        <ArrowRight className="w-4 h-4" />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
