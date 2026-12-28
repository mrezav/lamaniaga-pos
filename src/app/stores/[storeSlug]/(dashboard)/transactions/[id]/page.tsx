import { TransactionDetail } from "@/features/transaction/components/TransactionDetail";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

interface Props {
    params: Promise<{ id: string; storeSlug: string }>;
}

export default async function TransactionDetailPage({ params }: Props) {
    const { id, storeSlug } = await params;

    return (
        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            <div className="flex flex-col space-y-3 border-b border-slate-100">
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
