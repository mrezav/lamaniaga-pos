"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    AlertCircle,
    ArrowRight,
    BarChart3,
    Boxes,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    MonitorSmartphone,
    Moon,
    ReceiptText,
    Settings2,
    ShoppingCart,
    Smartphone,
    Store,
    Sun,
    Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const PAIN_SOLUTIONS = [
    {
        icon: ShoppingCart,
        pain: "Salah hitung & antrean panjang",
        solution:
            "Transaksi cepat & akurat dengan kalkulasi otomatis, cetak struk, dan cari barang pakai suara.",
    },
    {
        icon: CreditCard,
        pain: "Nota cicilan / tempo hilang",
        solution:
            "Simpan transaksi cicilan lengkap dengan riwayat pembayaran dan sisa tagihan per pelanggan.",
    },
    {
        icon: Tag,
        pain: "Harga grosir / nego susah diatur",
        solution:
            "Bebas sesuaikan harga langsung di setiap transaksi tanpa mengubah harga master produk.",
    },
    {
        icon: Boxes,
        pain: "Stok sering selisih & kosong",
        solution:
            "Pantau sisa stok ribuan SKU dan varian secara otomatis setiap kali barang terjual.",
    },
];

const PREVIEW_TABS = [
    {
        id: "pos",
        label: "Transaksi & Harga",
        icon: ShoppingCart,
        title: "Transaksi Cepat, Cicilan & Nego Harga",
        description:
            "Ubah harga langsung saat transaksi, simpan pembayaran cicilan/tempo, dan minimalkan salah hitung saat toko ramai.",
        images: [
            {
                src: "/images/pos-screen.png",
                caption: "Tampilan kasir utama dengan pencarian cepat & suara",
            },
            {
                src: "/images/pos-installment.png",
                caption:
                    "Pencatatan cicilan / tempo & penyesuaian harga per transaksi",
            },
        ],
    },
    {
        id: "products",
        label: "Stok & SKU",
        icon: Boxes,
        title: "Pemantauan Stok Otomatis Tanpa Selisih",
        description:
            "Kelola ribuan barang material, grosir, hingga multi-varian dengan catatan stok yang selalu diperbarui real-time.",
        images: [
            {
                src: "/images/products-screen.png",
                caption: "Daftar produk & pemantauan stok real-time",
            },
            {
                src: "/images/products-variant.png",
                caption: "Pengaturan varian ukuran, warna & kategori",
            },
        ],
    },
    {
        id: "analytics",
        label: "Catatan & Laporan",
        icon: BarChart3,
        title: "Catatan Lengkap & Laporan Omzet Otomatis",
        description:
            "Semua riwayat transaksi, cicilan, dan omzet harian hingga bulanan terekam rapi tanpa perlu rekap manual di buku.",
        images: [
            {
                src: "/images/transaction-detail.png",
                caption: "Detail transaksi lunas hingga cicilan",
            },
            {
                src: "/images/transaction-list.png",
                caption:
                    "Daftar seluruh riwayat transaksi masuk berdasarkan filter",
            },
            {
                src: "/images/summary-screen.png",
                caption:
                    "Ringkasan omzet, uang masuk, jumlah transaksi & produk terjual",
            },
            {
                src: "/images/analytics-screen.png",
                caption: "Trend Pendapatan transaksi perhari",
            },
        ],
    },
    {
        id: "settings",
        label: "Pengaturan Toko",
        icon: Settings2,
        title: "Atur Pajak, Struk & Identitas Toko",
        description:
            "Sesuaikan identitas toko, PPN, service charge, pembulatan harga, hingga nomor invoice berurutan sesuai kebutuhan toko Anda.",
        images: [
            {
                src: "/images/settings-profile.png",
                caption: "Pengaturan identitas toko, logo & banner",
            },
            {
                src: "/images/settings-tax.png",
                caption: "Konfigurasi pajak, pembulatan & format invoice",
            },
            {
                src: "/images/settings-cart.png",
                caption: "Konfigurasi kasir & checkout keranjang",
            },
        ],
    },
];

const BUSINESS_TYPES = [
    "Toko Bangunan",
    "Grosir & Agen",
    "Toko Kelontong",
    "Distributor & Supplier",
];

export default function LandingPage() {
    const [activeTab, setActiveTab] = useState(PREVIEW_TABS[0].id);
    const [imageIndex, setImageIndex] = useState(0);

    const current =
        PREVIEW_TABS.find((t) => t.id === activeTab) ?? PREVIEW_TABS[0];
    const totalImages = current.images.length;
    const currentImage = current.images[imageIndex] ?? current.images[0];

    const handleTabChange = (tabId: string) => {
        setActiveTab(tabId);
        setImageIndex(0); // reset ke gambar pertama saat ganti tab
    };

    const handlePrev = () => {
        setImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    };

    const handleNext = () => {
        setImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <main className="flex-1">
                {/* HERO SECTION: PAIN-DRIVEN + INTERACTIVE PREVIEW */}
                <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                        {/* Kiri: Copywriting Fokus Pain Point & CTA */}
                        <div className="space-y-5 lg:col-span-5">
                            <Badge
                                variant="outline"
                                className="border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-300"
                            >
                                Solusi Kasir Modern untuk UMKM
                            </Badge>

                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl leading-tight">
                                Berhenti Pusing soal{" "}
                                <span className="text-teal-600 dark:text-teal-400">
                                    Salah Hitung, Stok Selisih & Nota Hilang
                                </span>
                            </h1>

                            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                Dirancang untuk operasional{" "}
                                <strong className="font-semibold text-foreground">
                                    Toko Bangunan, Grosir, dan Ritel
                                </strong>
                                . Permudah transaksi, simpan cicilan pelanggan,
                                sesuaikan harga per transaksi, hingga pantau
                                laporan dan pengaturan toko Anda.
                            </p>

                            {/* Target Usaha Chips */}
                            <div className="flex flex-wrap gap-2">
                                {BUSINESS_TYPES.map((type) => (
                                    <span
                                        key={type}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground"
                                    >
                                        <Store className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                                        {type}
                                    </span>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button
                                    asChild
                                    size="lg"
                                    className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-sm"
                                >
                                    <Link href="/register">
                                        Mulai Gratis Sekarang
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    variant="outline"
                                    size="lg"
                                    className="rounded-xl border-border bg-card hover:bg-muted"
                                >
                                    <Link href="/login">Masuk ke Toko</Link>
                                </Button>
                            </div>

                            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                    Simpan Cicilan / Tempo
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                    Ubah Harga per Transaksi
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                    Laporan & Pengaturan Lengkap
                                </span>
                            </div>
                        </div>

                        {/* Kanan: Interactive Screenshot Preview */}
                        <div className="lg:col-span-7 min-w-0 space-y-3">
                            {/* Tab Selector */}
                            <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-muted/40 p-1">
                                {PREVIEW_TABS.map((tab) => {
                                    const Icon = tab.icon;
                                    const isActive = tab.id === activeTab;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() =>
                                                handleTabChange(tab.id)
                                            }
                                            className={cn(
                                                "flex flex-1 min-w-[115px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all",
                                                isActive
                                                    ? "bg-card text-foreground shadow-sm border border-border"
                                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                                            )}
                                        >
                                            <Icon className="h-3.5 w-3.5 shrink-0" />
                                            <span className="truncate">
                                                {tab.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Browser Frame Mockup */}
                            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
                                <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                                    </div>
                                    <span className="text-[11px] font-mono text-muted-foreground truncate px-2">
                                        {current.title}
                                    </span>
                                    <div className="flex items-center gap-2 shrink-0">
                                        {totalImages > 1 && (
                                            <span className="text-[11px] font-mono text-muted-foreground">
                                                {imageIndex + 1}/{totalImages}
                                            </span>
                                        )}
                                        <MonitorSmartphone className="h-3.5 w-3.5 text-muted-foreground" />
                                    </div>
                                </div>

                                {/* Area Gambar + Tombol Prev / Next */}
                                <div className="relative w-full bg-muted/30 group">
                                    <Image
                                        key={currentImage.src}
                                        src={currentImage.src}
                                        alt={
                                            currentImage.caption ??
                                            current.title
                                        }
                                        width={0}
                                        height={0}
                                        sizes="(max-width: 1024px) 100vw, 60vw"
                                        priority
                                        className="w-full h-auto max-h-[520px] object-contain transition-opacity duration-300"
                                    />

                                    {/* Tombol Prev / Next hanya muncul jika gambar lebih dari 1 */}
                                    {totalImages > 1 && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={handlePrev}
                                                aria-label="Gambar sebelumnya"
                                                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-sm backdrop-blur-sm transition hover:bg-background hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                aria-label="Gambar berikutnya"
                                                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-sm backdrop-blur-sm transition hover:bg-background hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>

                                            {/* Indikator Titik (Dots) */}
                                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-background/75 px-2.5 py-1 backdrop-blur-sm border border-border">
                                                {current.images.map(
                                                    (img, idx) => (
                                                        <button
                                                            key={img.src}
                                                            type="button"
                                                            onClick={() =>
                                                                setImageIndex(
                                                                    idx,
                                                                )
                                                            }
                                                            aria-label={`Lihat gambar ${idx + 1}`}
                                                            className={cn(
                                                                "h-1.5 rounded-full transition-all",
                                                                idx ===
                                                                    imageIndex
                                                                    ? "w-4 bg-teal-600 dark:bg-teal-400"
                                                                    : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70",
                                                            )}
                                                        />
                                                    ),
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="border-t border-border bg-card px-4 py-3">
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        <span className="font-semibold text-foreground mr-1.5">
                                            {current.title}:
                                        </span>
                                        {currentImage.caption ??
                                            current.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* PAIN -> SOLUTION STRIP (4 KOLOM PADAT) */}
                <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {PAIN_SOLUTIONS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.pain}
                                    className="rounded-2xl border border-border bg-card p-4 space-y-2 transition hover:border-teal-500/40"
                                >
                                    <div className="flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400">
                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">
                                            {item.pain}
                                        </span>
                                    </div>
                                    <div className="flex items-start gap-2 pt-1 border-t border-border">
                                        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                                            <Icon className="h-3.5 w-3.5" />
                                        </div>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            {item.solution}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* BENTO SHOWCASE (COMPACT 3-COLUMN) */}
                <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        <div className="group overflow-hidden rounded-2xl border border-border bg-card p-4 transition hover:border-teal-500/50">
                            <div className="relative mb-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted">
                                <Image
                                    src="/images/products-screen.png"
                                    alt="Preview Pemantauan Stok dan Varian"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 33vw"
                                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                />
                            </div>
                            <h3 className="text-sm font-semibold text-foreground">
                                Stok & Harga Terkendali
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Pantau sisa stok otomatis dan bebas sesuaikan
                                harga jual saat transaksi grosir/nego.
                            </p>
                        </div>

                        <div className="group overflow-hidden rounded-2xl border border-border bg-card p-4 transition hover:border-teal-500/50">
                            <div className="relative mb-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted">
                                <Image
                                    src="/images/transaction-detail.png"
                                    alt="Preview Catatan Lengkap dan Laporan"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 33vw"
                                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                />
                            </div>
                            <h3 className="text-sm font-semibold text-foreground">
                                Catatan Cicilan & Laporan Lengkap
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Semua transaksi tunai maupun cicilan tersimpan
                                rapi beserta laporan omzet harian hingga
                                bulanan.
                            </p>
                        </div>

                        <div className="group overflow-hidden rounded-2xl border border-border bg-card p-4 transition hover:border-teal-500/50">
                            <div className="relative mb-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted">
                                <Image
                                    src="/images/settings-screen.png"
                                    alt="Preview Pengaturan Toko"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 33vw"
                                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                />
                            </div>
                            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                                <ReceiptText className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                Pengaturan Toko Fleksibel
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Atur pembulatan Rp 100–Rp 1.000, PPN, nomor
                                invoice berurutan, dan auto-print struk.
                            </p>
                        </div>

                        <div className="group overflow-hidden rounded-2xl border border-border bg-card p-4 transition hover:border-teal-500/50">
                            {/* 3 gambar disatukan dalam satu area aspect-[16/9] */}
                            <div className="mb-3 grid aspect-[16/9] w-full grid-cols-3 gap-1.5 overflow-hidden rounded-xl border border-border bg-muted/60 p-1.5">
                                <div className="relative h-full w-full overflow-hidden rounded-lg border border-border/60 bg-background">
                                    <Image
                                        src="/images/responsive-1.png"
                                        alt="Tampilan Kasir di HP"
                                        fill
                                        sizes="(max-width: 768px) 33vw, 12vw"
                                        className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <div className="relative h-full w-full overflow-hidden rounded-lg border border-border/60 bg-background">
                                    <Image
                                        src="/images/responsive-2.png"
                                        alt="Tampilan Stok di HP"
                                        fill
                                        sizes="(max-width: 768px) 33vw, 12vw"
                                        className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <div className="relative h-full w-full overflow-hidden rounded-lg border border-border/60 bg-background">
                                    <Image
                                        src="/images/responsive-3.png"
                                        alt="Tampilan Laporan di HP"
                                        fill
                                        sizes="(max-width: 768px) 33vw, 12vw"
                                        className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                            </div>
                            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                                <ReceiptText className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                                Tampilan Sempurna Di Semua Perangkat
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Akses dimanapun dan kapanpun menggunakan
                                perangkat yang ada.
                            </p>
                        </div>
                    </div>
                </section>
                {/* RESPONSIVE & DARK MODE HIGHLIGHT (COMPACT 2-COLUMN) */}
                <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {/* Card 1: Responsif */}
                        <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition hover:border-teal-500/40">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                                <Smartphone className="h-5 w-5" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-sm font-semibold text-foreground">
                                    Responsif di HP, Tablet & Desktop
                                </h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Kelola kasir dari komputer meja, cek stok
                                    langsung dari HP saat keliling gudang, atau
                                    pantau omzet dari tablet tanpa tampilan
                                    berantakan.
                                </p>
                            </div>
                        </div>

                        {/* Card 2: Tema Gelap */}
                        <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition hover:border-teal-500/40">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-amber-300">
                                <Moon className="h-5 w-5 dark:hidden" />
                                <Sun className="hidden h-5 w-5 dark:block" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-sm font-semibold text-foreground">
                                    Mendukung Tema Gelap (Dark Mode)
                                </h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Dirancang nyaman untuk penggunaan seharian
                                    di kasir. Beralih antara mode terang dan
                                    gelap kapan saja agar mata tidak cepat
                                    lelah.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* COMPACT FOOTER */}
            <footer className="border-t border-border bg-card/50">
                <div className="mx-auto flex flex-col sm:flex-row max-w-7xl items-center justify-between gap-2 px-4 py-4 sm:px-6 text-xs text-muted-foreground">
                    <p>
                        © {new Date().getFullYear()} Lamaniaga POS. All rights
                        reserved.
                    </p>
                    <p>
                        Dibuat untuk operasional Toko Bangunan, Grosir & UMKM
                        Indonesia.
                    </p>
                </div>
            </footer>
        </div>
    );
}
