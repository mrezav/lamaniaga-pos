import { CustomerForm } from "@/features/customers/components/CustomerForm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export default async function CreateCustomerPage({
    params,
}: {
    params: Promise<{ storeSlug: string }>;
}) {
    const { storeSlug } = await params;
    return (
        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-[420px] space-y-6 w-full">
            {/* TOP NAVIGATION & HEADER BAR */}
            <div className="flex flex-col pb-2 space-y-3 border-b border-slate-100">
                <Link
                    href={`/stores/${storeSlug}/categories`}
                    className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900 gap-1 w-fit transition-colors"
                >
                    <ChevronLeft className="h-3.5 w-3.5" /> Kembali ke Daftar
                    Pelanggan
                </Link>

                <div>
                    <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                        Buat Pelanggan
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Tambahkan pelanggan baru di toko anda.
                    </p>
                </div>
            </div>

            {/* MAIN FORM CONTAINER (Sekarang Full Width) */}
            <div className="w-full">
                <CustomerForm storeSlug={storeSlug}></CustomerForm>
            </div>
        </div>
    );
}
