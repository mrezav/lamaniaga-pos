import { Button } from "@/components/ui/button";
import { getStoreSettings } from "@/features/store/actions/get-store-settings";
import { StoreSettingsTabs } from "@/features/store/components/StoreSettingsTabs";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface SettingsProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function SettingsPage({ params }: SettingsProps) {
    const { storeSlug } = await params;
    const result = await getStoreSettings(storeSlug);

    if (!result.success) {
        if (!result.success) {
            return (
                <div className="bg-card p-6 sm:p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col items-center justify-center text-center min-h-80 space-y-4 w-full">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive">
                        <AlertCircle className="h-6 w-6" />
                    </div>
                    <div className="space-y-1 max-w-md">
                        <h2 className="text-lg font-semibold text-foreground">
                            Akses Ditolak
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {result.error || "Gagal memuat pengaturan toko."}
                        </p>
                    </div>
                    <Button
                        asChild
                        variant="default"
                        className="border-border bg-card text-foreground hover:bg-muted dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
                    >
                        <Link href={`/stores/${storeSlug}/dashboard`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali ke Dashboard
                        </Link>
                    </Button>
                </div>
            );
        }
    }

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Pengaturan Toko
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Sesuaikan kebijakan toko di satu halaman terpusat
                    </p>
                </div>
            </div>
            <div className="w-full">
                <StoreSettingsTabs
                    initialData={result.data}
                    storeSlug={storeSlug}
                />
            </div>
        </div>
    );
}
