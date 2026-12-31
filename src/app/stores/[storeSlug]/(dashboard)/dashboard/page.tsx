import { getStoreSettings } from "@/features/store/actions/get-store-settings";
import { StorePreviewCard } from "@/features/store/components/StorePreviewCard";
import { UserAction } from "@/types";
import {
    ShoppingCart,
    Calendar,
    Settings,
    ReceiptIcon,
    UsersRound,
    ArrowLeftRight,
    ChartColumn,
    UserPlus2,
    Boxes,
    PackageIcon,
    AlertTriangle,
    Clock,
    ChevronRight,
    Receipt,
} from "lucide-react";
import Link from "next/link";

export default async function StoreDashboardPage({
    params,
}: {
    params: Promise<{ storeSlug: string }>;
}) {
    const { storeSlug } = await params;
    const response = await getStoreSettings(storeSlug);

    // Type narrowing: cek response.success terlebih dahulu
    if (!response.success) {
        // Opsi A: Tampilkan pesan error / fallback
        // return <div>{response.error}</div>;
        // Opsi B: Jika tetap ingin halaman jalan pakai DEFAULT_CURRENCY
    }

    const store = response.success ? response.data.store : null;
    const settings = response.success ? response.data.settings : null;

    // Definisikan item menu agar kode lebih bersih dan mudah dirawat
    const quickMenus = [
        {
            id: 1,
            name: "Mulai Belanja (Kasir)",
            description: "Mulai transaksi baru secara real-time",
            href: (slug: string) => `/stores/${slug}/checkout`,
            icon: ShoppingCart,
            color: "bg-emerald-50 text-emerald-600 border-emerald-100/70",
            hoverColor: "group-hover:bg-emerald-600 group-hover:text-white",
        },
        {
            id: 2,
            name: "Kategori",
            description: "Kelompokkan produk agar mudah ditemukan",
            href: (slug: string) => `/stores/${slug}/categories`,
            icon: Boxes,
            color: "bg-amber-50 text-amber-600 border-amber-100/70",
            hoverColor: "group-hover:bg-amber-600 group-hover:text-white",
        },

        {
            id: 3,
            name: "Produk",
            description: "Kelola stok, harga, dan variasi produk Anda",
            href: (slug: string) => `/stores/${slug}/products`,
            icon: PackageIcon,
            color: "bg-blue-50 text-blue-600 border-blue-100/70",
            hoverColor: "group-hover:bg-blue-600 group-hover:text-white",
        },
        {
            id: 4,
            name: "Pelanggan",
            description: "Catat semua pembeli yang rutin berbelanja",
            href: (slug: string) => `/stores/${slug}/customers`,
            icon: UsersRound,
            color: "bg-fuschia-50 text-fuchsia-600 border-fuchsia-100/70",
            hoverColor: "group-hover:bg-fuchsia-600 group-hover:text-white",
        },
        {
            id: 5,
            name: "Transaksi",
            description: "Temukan transaksi yang telah tercatat",
            href: (slug: string) => `/stores/${slug}/transactions`,
            icon: ReceiptIcon,
            color: "bg-emerald-50 text-emerald-600 border-emerald-100/70",
            hoverColor: "group-hover:bg-emerald-600 group-hover:text-white",
        },
        {
            id: 6,
            name: "Laporan",
            description: "Analisa seluruh transaksi",
            href: (slug: string) => `/stores/${slug}/reports`,
            icon: ChartColumn,
            color: "bg-blue-50 text-blue-600 border-blue-100/70",
            hoverColor: "group-hover:bg-blue-600 group-hover:text-white",
        },
        {
            id: 7,
            name: "Member Toko",
            description: "Kelola keanggotaan di toko anda",
            href: (slug: string) => `/stores/${slug}/members`,
            icon: UserPlus2,
            color: "bg-rose-50 text-rose-600 border-rose-100/70",
            hoverColor: "group-hover:bg-rose-600 group-hover:text-white",
        },
        {
            id: 8,
            name: "Ganti Toko",
            description: "Buat baru atau bergabung ke toko lain",
            href: (slug: string) => `/stores`,
            icon: ArrowLeftRight,
            color: "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200/70",
            hoverColor: "group-hover:bg-fuchsia-800 group-hover:text-white",
        },
        {
            id: 9,
            name: "Pengaturan Toko",
            description: "Sesuaikan profil dan kebijakan Toko",
            href: (slug: string) => `/stores/${slug}/settings`,
            icon: Settings,
            color: "bg-slate-50 text-slate-600 border-slate-200/70",
            hoverColor: "group-hover:bg-slate-800 group-hover:text-white",
        },
    ];

    // Contoh struktur data notifikasi (nanti bisa diganti dari hasil query DB/API)
    const notifications = [
        {
            id: "low-stock",
            title: "Stok Menipis",
            description: "3 produk mendekati batas stok minimum.",
            href: `/${storeSlug}/products?filter=low-stock`,
            icon: AlertTriangle,
            tone: "text-amber-400 bg-amber-500/10 border-amber-500/20",
        },
        {
            id: "due-transactions",
            title: "Transaksi Jatuh Tempo",
            description: "2 tagihan/cicilan perlu ditindaklanjuti hari ini.",
            href: `/${storeSlug}/transactions?status=due`,
            icon: Clock,
            tone: "text-rose-400 bg-rose-500/10 border-rose-500/20",
        },
        {
            id: "pending-transactions",
            title: "Transaksi Pending",
            description: "4 transaksi menunggu pembayaran.",
            href: `/${storeSlug}/transactions?status=pending`,
            icon: Receipt,
            tone: "text-sky-400 bg-sky-500/10 border-sky-500/20",
        },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500 w-full">
            {/* Welcome Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {/* StorePreviewCard: di atas saat mobile, di kiri (1/3) saat desktop */}
                <div className="lg:col-span-1">
                    {store && settings && (
                        <div className="order-1 lg:order-2 lg:col-span-1">
                            <StorePreviewCard
                                className="h-full"
                                name={store.name}
                                phoneNumber={store.phoneNumber}
                                address={store.address}
                                bannerUrl={store.bannerUrl}
                                logoUrl={store.logoUrl}
                                isActive={store.isActive}
                                timezone={settings.timezone}
                                currencyCode={settings.currencyCode}
                                joinCode={store.joinCode}
                            />
                        </div>
                    )}
                </div>

                {/* Selamat Datang + List Notifikasi: di bawah saat mobile, di kanan (2/3) saat desktop */}
                <div className="lg:col-span-2 flex flex-col justify-between gap-6 bg-gradient-to-r from-slate-900 to-[#1E293B] p-6 sm:p-8 rounded-3xl text-white border border-[#334155]/20 shadow-xl shadow-slate-900/5 relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

                    {/* Header Selamat Datang */}
                    <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <h1 className="text-xl font-extrabold tracking-tight">
                                Selamat Datang Kembali!
                            </h1>
                            <p className="text-slate-400 text-sm font-medium">
                                Kelola aktivitas harian, data transaksi, dan
                                laporan performa toko Anda dari sini.
                            </p>
                        </div>
                        <div className="relative shrink-0 w-fit flex items-center gap-2 bg-slate-800/60 border border-slate-700/50 px-4 py-2.5 rounded-2xl text-xs font-mono text-slate-300">
                            <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                            <span>
                                {new Date().toLocaleDateString("id-ID", {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                })}
                            </span>
                        </div>
                    </div>

                    {/* List Notifikasi */}
                    {notifications.length > 0 && (
                        <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-700/50 pt-5">
                            {notifications.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-700/50 bg-slate-800/40 p-3.5 transition hover:bg-slate-800/80 hover:border-slate-600"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div
                                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${item.tone}`}
                                            >
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-300" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-semibold text-slate-100">
                                                {item.title}
                                            </p>
                                            <p className="text-[11px] leading-relaxed text-slate-400">
                                                {item.description}
                                            </p>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* KANAN: Grid Menu Utama (2 Kolom di Layar Lebar) */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {quickMenus.map((menu, idx) => {
                    const IconComponent = menu.icon;
                    const isPrimary = menu.id == 1;

                    return (
                        <Link
                            key={menu.id ?? idx}
                            href={menu.href(storeSlug)}
                            className={`group block ${isPrimary ? "col-span-2 lg:col-span-1" : ""}`}
                        >
                            <div
                                className={`h-full p-6 rounded-[2rem] border transition-all duration-300 flex flex-col justify-between relative overflow-hidden group-hover:-translate-y-1.5 ${
                                    isPrimary
                                        ? "bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 dark:from-teal-600 dark:via-teal-700 dark:to-emerald-900 border-teal-500/40 dark:border-teal-400/50 shadow-xl shadow-slate-900/20 dark:shadow-teal-950/50 ring-1 ring-teal-400/20 dark:ring-teal-300/30 hover:shadow-2xl hover:shadow-teal-500/25 dark:hover:shadow-teal-500/30"
                                        : "bg-white dark:bg-slate-900/80 border-slate-200/70 dark:border-slate-800 shadow-sm dark:shadow-none hover:shadow-md dark:hover:shadow-black/30 hover:border-slate-300 dark:hover:border-slate-700"
                                }`}
                            >
                                {/* Efek Lingkaran Glow */}
                                <div
                                    className={`absolute -right-8 -top-8 w-32 h-32 rounded-full pointer-events-none transition-all duration-500 ${
                                        isPrimary
                                            ? "bg-teal-400/25 dark:bg-white/15 blur-2xl opacity-100 group-hover:scale-125"
                                            : "bg-slate-100/80 dark:bg-slate-800/60 blur-xl opacity-0 group-hover:opacity-100"
                                    }`}
                                />

                                {/* Dekorasi garis bawah halus khusus menu utama */}
                                {isPrimary && (
                                    <div className="absolute -left-10 -bottom-10 w-28 h-28 rounded-full bg-emerald-500/15 dark:bg-teal-300/15 blur-2xl pointer-events-none" />
                                )}

                                <div className="space-y-4 relative z-10">
                                    {/* Baris Atas: Icon + Badge */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div
                                            className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-sm transition-all duration-300 ${
                                                isPrimary
                                                    ? "bg-teal-500 dark:bg-white/20 text-white border-teal-400/60 dark:border-white/30 backdrop-blur-sm shadow-teal-500/30 dark:shadow-black/20 group-hover:scale-105 group-hover:rotate-3"
                                                    : `${menu.color} ${menu.hoverColor} dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200`
                                            }`}
                                        >
                                            <IconComponent className="w-5 h-5" />
                                        </div>

                                        {isPrimary && (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-500/20 dark:bg-white/20 text-teal-300 dark:text-white border border-teal-400/30 dark:border-white/30 backdrop-blur-sm">
                                                <span className="w-1.5 h-1.5 rounded-full bg-teal-300 dark:bg-white animate-pulse" />
                                                Utama
                                            </span>
                                        )}
                                    </div>

                                    {/* Teks Deskripsi */}
                                    <div className="space-y-1">
                                        <h4
                                            className={`font-extrabold text-base tracking-tight flex items-center gap-1.5 ${
                                                isPrimary
                                                    ? "text-white"
                                                    : "text-slate-800 dark:text-slate-100"
                                            }`}
                                        >
                                            {menu.name}
                                        </h4>
                                        <p
                                            className={`text-xs font-medium leading-relaxed ${
                                                isPrimary
                                                    ? "text-teal-50/85 dark:text-teal-50/90"
                                                    : "text-slate-500 dark:text-slate-400"
                                            }`}
                                        >
                                            {menu.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* Dashboard Empty Statistic Cards */}
            {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md shadow-slate-100/50 hover:shadow-lg transition-all flex items-center justify-between group">
                    <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Total Penjualan
                        </span>
                        <p className="text-2xl font-black text-slate-800">
                            Rp 0
                        </p>
                        <span className="text-[10px] text-slate-400 font-medium">
                            Hari ini
                        </span>
                    </div>
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center border border-blue-100 group-hover:scale-110 transition-transform">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md shadow-slate-100/50 hover:shadow-lg transition-all flex items-center justify-between group">
                    <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Transaksi Kasir
                        </span>
                        <p className="text-2xl font-black text-slate-800">0</p>
                        <span className="text-[10px] text-slate-400 font-medium">
                            Berhasil diproses
                        </span>
                    </div>
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center border border-indigo-100 group-hover:scale-110 transition-transform">
                        <ShoppingCart className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md shadow-slate-100/50 hover:shadow-lg transition-all flex items-center justify-between group">
                    <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Total Produk
                        </span>
                        <p className="text-2xl font-black text-slate-800">0</p>
                        <span className="text-[10px] text-slate-400 font-medium">
                            Aktif di katalog
                        </span>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-100 group-hover:scale-110 transition-transform">
                        <Package className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md shadow-slate-100/50 hover:shadow-lg transition-all flex items-center justify-between group">
                    <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Stok Kritis
                        </span>
                        <p className="text-2xl font-black text-slate-800">0</p>
                        <span className="text-[10px] text-red-500 font-bold">
                            Perlu restok
                        </span>
                    </div>
                    <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center border border-rose-100 group-hover:scale-110 transition-transform">
                        <Layers className="w-6 h-6" />
                    </div>
                </div>
            </div> */}
        </div>
    );
}
