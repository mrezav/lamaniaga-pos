import { CreateProductForm } from "@/features/product/components/CreateProductForm";
import { getStoreBySlug } from "@/lib/store";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

interface CreateProductPageProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function CreateProductPage({
    params,
}: CreateProductPageProps) {
    const { storeSlug } = await params;
    const store = await getStoreBySlug(storeSlug);

    if (!store) {
        notFound();
    }

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:justify-between gap-4 border-b border-border pb-5">
                <Link
                    href={`/stores/${storeSlug}/products`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 mb-3 w-fit"
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Kembali ke Daftar Produk
                </Link>

                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Tambah Produk
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Tambahkan produk single atau varian baru.
                    </p>
                </div>
            </div>

            <div className="w-full">
                <CreateProductForm storeSlug={storeSlug} />
            </div>
        </div>
    );
}
