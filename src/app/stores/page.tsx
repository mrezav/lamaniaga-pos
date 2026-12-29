import { Button } from "@/components/ui/button";
import { Store } from "lucide-react";
import Link from "next/link";
import { OnboardingHeader } from "@/components/shared/OnboardingHeader";
import { StoreSelector, JoinStoreForm } from "@/features/store/components";
import {
    dehydrate,
    HydrationBoundary,
    QueryClient,
} from "@tanstack/react-query";
import { getCurrentProfileAction } from "@/features/user/actions/get-current-profile";
import { redirect } from "next/navigation";
import { ProfileRow } from "@/db/schema";
import { getUserStoresActions } from "@/features/store/actions/get-user-stores";

export default async function OnboardingPage() {
    const queryClient = new QueryClient();

    await queryClient.prefetchQuery({
        queryKey: ["user-stores"],
        queryFn: async () => {
            const response = await getUserStoresActions();
            if (!response.success) {
                throw new Error(response.error);
            }
            return response.data;
        },
    });

    const response = await getCurrentProfileAction();
    if (!response.success || !response.data) {
        redirect("/login");
    }
    const userProfile: ProfileRow = response.data;

    return (
        <div className="relative min-h-screen bg-background text-foreground flex flex-col overflow-x-clip">
            {/* Ambient background glow (halus di light & dark mode) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent dark:from-blue-500/15"
            />

            <OnboardingHeader />

            <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
                <div className="max-w-4xl w-full space-y-8 sm:space-y-10 py-4 sm:py-8">
                    {/* Header Section */}
                    <div className="text-center space-y-3 animate-in fade-in slide-in-from-top-4 duration-700">
                        <div className="inline-flex items-center rounded-full border border-border bg-card/80 px-3.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
                            Manajemen Toko
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                            Selamat Datang,{" "}
                            <span className="bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                                {userProfile.fullName}
                            </span>
                            !
                        </h1>
                        <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                            Pilih toko Anda, buat baru, atau bergabung
                            menggunakan kode akses.
                        </p>
                    </div>

                    {/* Store Selector */}
                    <HydrationBoundary state={dehydrate(queryClient)}>
                        <StoreSelector />
                    </HydrationBoundary>

                    {/* Action Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
                        {/* Section 1: Buat Toko Baru */}
                        <div className="group relative bg-card text-card-foreground p-6 sm:p-8 rounded-3xl border border-border shadow-sm hover:shadow-xl hover:border-blue-500/40 dark:hover:border-blue-400/40 transition-all duration-300 flex flex-col items-center text-center animate-in fade-in slide-in-from-left-4 duration-700">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 mb-6 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl sm:rounded-3xl flex items-center justify-center ring-1 ring-blue-500/20 group-hover:scale-105 group-hover:bg-blue-500/15 transition-all duration-300">
                                <Store className="w-8 h-8 sm:w-10 sm:h-10" />
                            </div>

                            <div className="space-y-2 mb-8">
                                <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                                    Buat Toko Baru
                                </h2>
                                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-sm">
                                    Mulai dari awal untuk mengelola produk,
                                    transaksi, dan stok Anda sendiri.
                                </p>
                            </div>

                            <Link
                                href="/stores/create"
                                className="w-full mt-auto"
                            >
                                <Button className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold rounded-2xl bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 shadow-lg shadow-blue-500/25 dark:shadow-none transition-all duration-200 active:scale-[0.99]">
                                    Buat Toko Sekarang
                                </Button>
                            </Link>
                        </div>

                        {/* Section 2: Bergabung dengan Toko */}
                        <JoinStoreForm userId={userProfile.id} />
                    </div>
                </div>
            </main>
        </div>
    );
}
