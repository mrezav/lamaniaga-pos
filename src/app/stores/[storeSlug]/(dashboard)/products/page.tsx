import { ProductList } from "@/features/product/components/ProductList";
import { getStoreSettings } from "@/features/store/actions/get-store-settings";

interface ProductsPageProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function ProductsPage({ params }: ProductsPageProps) {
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
        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            <div className="flex flex-col pb-2 sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        Daftar Produk
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Kelola semua produk bertipe single ataupun variant.
                    </p>
                </div>
            </div>
            <div className="w-full">
                <ProductList storeSlug={storeSlug} settings={settings} />
            </div>
        </div>
    );
}
