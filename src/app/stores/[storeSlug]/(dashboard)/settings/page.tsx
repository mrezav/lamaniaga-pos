import { getStoreSettings } from "@/features/store/actions/get-store-settings";
import { StoreSettingsTabs } from "@/features/store/components/StoreSettingsTabs";
import { notFound } from "next/navigation";

interface SettingsProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function SettingsPage({ params }: SettingsProps) {
    const { storeSlug } = await params;
    const result = await getStoreSettings(storeSlug);
    console.log("getstoresettings", result);

    if (!result.success) {
        notFound();
    }

    return (
        <div className="bg-white p-8 md:p-12 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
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
