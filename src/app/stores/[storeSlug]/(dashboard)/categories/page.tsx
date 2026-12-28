import { CategoryTable } from "@/features/category/components/category-table";

interface CategoriesPageProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function CategoriesPage({ params }: CategoriesPageProps) {
    const { storeSlug } = await params;

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-[420px] space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col pb-2 sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        Daftar Kategori
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Kelompokan produk untuk mempermudah navigasi pelanggan.
                    </p>
                </div>
            </div>

            {/* COMPONENT TABEL UTAMA (Otomatis Full Width) */}
            <div className="w-full">
                <CategoryTable storeSlug={storeSlug} />
            </div>
        </div>
    );
}
