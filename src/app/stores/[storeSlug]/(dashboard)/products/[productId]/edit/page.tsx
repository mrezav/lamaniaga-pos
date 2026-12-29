import getProductByIdAction from "@/features/product/actions/get-product";
import { EditProductForm } from "@/features/product/components/EditProductForm";
import { editProductSchema } from "@/features/product/schemas/product-schema";
import { UserAction } from "@/types";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

interface EditProductPageProps {
    params: Promise<{ storeSlug: string; productId: string }>;
}

export default async function CreateProductPage({
    params,
}: EditProductPageProps) {
    const { storeSlug, productId } = await params;

    const { success, error, data } = await getProductByIdAction(
        productId,
        storeSlug,
        UserAction.EDIT,
    );
    if (!success) {
        // JIKA USER TIDAK MEMILIKI AUTHORIZATION UNTUK HALAMAN/AKSI INI TAMBAHKAN ?trigger=unauthorized SAAT REDIRECT
        // UNTUK MEMICU TOASTTRIGGER
        redirect(`/stores/${storeSlug}/products?trigger=unauthorized`);
    }

    const initialData = editProductSchema.parse(data);

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:justify-between gap-4 border-b border-border pb-5">
                <Link
                    href={`/stores/${storeSlug}/products`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 mb-3 w-fit"
                >
                    <ChevronLeft className="h-3.5 w-3.5" /> Kembali ke Daftar
                    Produk
                </Link>
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Perbarui Produk
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Perbarui informasi produk di toko anda.
                    </p>
                </div>
            </div>
            <div className="w-full">
                <EditProductForm
                    storeSlug={storeSlug}
                    productId={productId}
                    initialData={initialData}
                />
            </div>
        </div>
    );
}
