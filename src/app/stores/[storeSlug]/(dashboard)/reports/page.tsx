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
    return <ReportsView storeSlug={storeSlug} settings={settings} />;
}
