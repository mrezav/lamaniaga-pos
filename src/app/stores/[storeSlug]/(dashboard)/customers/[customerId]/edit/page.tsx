import { CustomerForm } from "@/features/customers/components/CustomerForm";
import { findCustomerByIdAndStoreId } from "@/features/customers/repositories/find-one";
import { checkPermission } from "@/lib/permission";
import { getStoreBySlug } from "@/lib/store";
import { UserAction } from "@/types";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toast } from "sonner";

interface EditCustomerPageProps {
    params: Promise<{ storeSlug: string; customerId: string }>;
}

export default async function EditCustomerPage({
    params,
}: EditCustomerPageProps) {
    const { storeSlug, customerId } = await params;
    const store = await getStoreBySlug(storeSlug);
    await checkPermission(store.id, "customer", UserAction.EDIT);

    const customer = await findCustomerByIdAndStoreId(customerId, store.id);
    // console.log(customer);

    if (!customer) {
        toast.error("Data Pelanggan tidak ditemukan");
        notFound();
    }
    return (
        <div className="bg-white p-6 md:p-10 rounded-[2rem] border border-slate-200/60 shadow-sm flex flex-col min-h-[420px] space-y-6 w-full">
            {/* TOP NAVIGATION & HEADER BAR */}
            <div className="flex flex-col pb-2 space-y-3 border-b border-slate-100">
                <Link
                    href={`/stores/${storeSlug}/customers`}
                    className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900 gap-1 w-fit transition-colors"
                >
                    <ChevronLeft className="h-3.5 w-3.5" /> Kembali ke Pelanggan
                </Link>

                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                        Kelola Pelanggan
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Tambahkan atau perbarui data pelanggan.
                    </p>
                </div>
            </div>

            {/* MAIN FORM CONTAINER (Sekarang Full Width) */}
            <div className="w-full">
                <CustomerForm
                    storeSlug={storeSlug}
                    initialData={customer}
                ></CustomerForm>
            </div>
        </div>
    );
}
