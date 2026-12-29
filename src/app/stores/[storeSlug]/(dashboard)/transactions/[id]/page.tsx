import { TransactionDetail } from "@/features/transaction/components/TransactionDetail";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

interface Props {
    params: Promise<{ id: string; storeSlug: string }>;
}

export default async function TransactionDetailPage({ params }: Props) {
    const { id, storeSlug } = await params;

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
                <Link
                    href={`/stores/${storeSlug}/transactions`}
                    className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900 gap-1 w-fit transition-colors"
                >
                    <ChevronLeft className="h-3.5 w-3.5" /> Kembali ke Daftar
                    Transaksi
                </Link>
            </div>
            <div className="w-full">
                <TransactionDetail
                    id={id}
                    storeSlug={storeSlug}
                ></TransactionDetail>
            </div>
        </div>
    );
}
