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
        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            <div className="border-b border-slate-100 p-2">
                <Link
                    href={`/stores/${storeSlug}/products`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 mb-3 w-fit"
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Kembali ke Daftar Produk
                </Link>

                <div>
                    <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                        Tambah Produk
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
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
