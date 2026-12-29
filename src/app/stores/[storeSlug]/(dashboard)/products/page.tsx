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
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Daftar Produk
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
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
