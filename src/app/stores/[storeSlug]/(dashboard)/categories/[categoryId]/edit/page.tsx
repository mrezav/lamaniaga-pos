import { getCategoryByIdAction } from "@/features/category/actions/get-category";
import { CategoryForm } from "@/features/category/components/CategoryForm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export default async function EditCategoryPage({
    params,
}: {
    params: Promise<{ storeSlug: string; categoryId: string }>;
}) {
    const { storeSlug, categoryId } = await params;
    const response = await getCategoryByIdAction(categoryId, storeSlug);

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:justify-between gap-4 border-b border-border pb-5">
                <Link
                    href={`/stores/${storeSlug}/categories`}
                    className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900 gap-1 w-fit transition-colors"
                >
                    <ChevronLeft className="h-3.5 w-3.5" /> Kembali ke Daftar
                    Kategori
                </Link>

                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Perbarui Kategori
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Perbarui data kategori untuk manajemen produk yang lebih
                        rapi.
                    </p>
                </div>
            </div>

            {/* MAIN FORM CONTAINER (Sekarang Full Width) */}
            <div className="w-full">
                <CategoryForm
                    categoryId={categoryId}
                    storeSlug={storeSlug}
                    initialData={response.success ? response.data : undefined}
                    serverError={!response.success ? response.error : undefined}
                />
            </div>
        </div>
    );
}
