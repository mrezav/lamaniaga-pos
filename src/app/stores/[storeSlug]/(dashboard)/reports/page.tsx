import { ReportsView } from "@/features/report/components/ReportsView";
import { getStoreSettings } from "@/features/store/actions/get-store-settings";

interface ReportsPageProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function ReportsPage({ params }: ReportsPageProps) {
    const { storeSlug } = await params;
    const response = await getStoreSettings(storeSlug);

    // Type narrowing: cek response.success terlebih dahulu
    if (!response.success) {
        // Opsi A: Tampilkan pesan error / fallback
        // return <div>{response.error}</div>;
        // Opsi B: Jika tetap ingin halaman jalan pakai DEFAULT_CURRENCY
    }

    const settings = response.success ? response.data.settings : null;
    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Laporan
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Pantau Seluruh Kegiatan Dan Transaksi Bisnis Anda
                    </p>
                </div>
            </div>

            {/* COMPONENT TABEL UTAMA (Otomatis Full Width) */}
            <div className="w-full">
                <ReportsView storeSlug={storeSlug} settings={settings} />;
            </div>
        </div>
    );
}
