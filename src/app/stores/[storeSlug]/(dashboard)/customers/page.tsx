import { CustomerTable } from "@/features/customers/components/CustomerTable";

interface CustomersPageProps {
    params: Promise<{ storeSlug: string }>;
}

export default async function CustomersPage({ params }: CustomersPageProps) {
    const { storeSlug } = await params;

    return (
        /* CONTEXT PARENT PREMIUM: Menggunakan rounded-[2rem] & background putih bersih */
        <div className="bg-card p-8 md:p-12 rounded-[2rem] border border-border shadow-sm flex flex-col min-h-105 space-y-6 w-full">
            {/* TOP HEADER BAR: Judul & Deskripsi Halaman */}
            <div className="flex flex-col sm:justify-between gap-4 border-b border-border pb-5">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        Pelanggan
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Kelola data seluruh pelanggan di toko anda.
                    </p>
                </div>
            </div>

            {/* COMPONENT TABEL UTAMA (Otomatis Full Width) */}
            <div className="w-full">
                <CustomerTable storeSlug={storeSlug}></CustomerTable>
            </div>
        </div>
    );
}
