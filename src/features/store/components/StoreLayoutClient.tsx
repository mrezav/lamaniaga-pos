"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToastStore } from "@/state/useToastStore";
import {
    LayoutDashboard,
    Boxes,
    LogOut,
    User,
    PackageIcon,
    ShoppingCart,
    ReceiptIcon,
    Menu,
    ChartColumn,
    ArrowLeftRight,
    Settings,
    UsersIcon,
    UserPlus2,
} from "lucide-react";
import { ProfileRow, StoreMemberRow, StoreRow } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarContent } from "./SidebarContent";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

interface StoreLayoutClientProps {
    children: React.ReactNode;
    store: StoreRow;
    profile: ProfileRow;
    storeMember: StoreMemberRow;
}

export function StoreLayoutClient({
    children,
    store,
    profile,
    storeMember,
}: StoreLayoutClientProps) {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();
    const { showToast } = useToastStore();

    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // <-- tambahkan ini
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    const copyStoreCode = async () => {
        if (store.joinCode) {
            await navigator.clipboard.writeText(store.joinCode);
            setIsCopied(true);
            showToast("Kode toko berhasil disalin!", "success");
            setTimeout(() => setIsCopied(false), 2000);
        }
    };

    const menuItems = [
        {
            name: "Dashboard",
            href: `/stores/${store.slug}/dashboard`,
            icon: LayoutDashboard,
        },
        {
            name: "Kasir",
            href: `/stores/${store.slug}/checkout`,
            icon: ShoppingCart,
        },
        {
            name: "Kategori",
            href: `/stores/${store.slug}/categories`,
            icon: Boxes,
        },
        {
            name: "Produk",
            href: `/stores/${store.slug}/products`,
            icon: PackageIcon,
        },
        {
            name: "Pelanggan",
            href: `/stores/${store.slug}/customers`,
            icon: UsersIcon,
        },
        {
            name: "Transaksi",
            href: `/stores/${store.slug}/transactions`,
            icon: ReceiptIcon,
        },
        {
            name: "Laporan",
            href: `/stores/${store.slug}/reports`,
            icon: ChartColumn,
        },
    ];

    if (storeMember && storeMember?.role == "owner") {
        menuItems.push({
            name: "Member Toko",
            href: `/stores/${store.slug}/members`,
            icon: UserPlus2,
        });
    }

    const routeLabels: Record<string, string> = {
        dashboard: "Ringkasan Toko",
        checkout: "Checkout",
        categories: "Kategori",
        products: "Produk",
        members: "Member Toko",
        transactions: "Transaksi",
        create: "Buat Data",
        edit: "Ubah Data",
    };
    const currentPage = pathname.split("/").pop() || "";
    const currentModule = pathname.split("/").at(-2) || "";
    const pageName: string = routeLabels[currentPage]
        ? currentPage
        : currentModule;
    const title = routeLabels[pageName];

    const handleLogout = async () => {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            showToast("Berhasil keluar dari akun.", "success");
            router.push("/login");
            router.refresh();
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Gagal melakukan logout";
            showToast(message, "error");
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans w-full relative">
            {/* 1. Desktop Sidebar Navigation */}
            {/* Sidebar sudah menggunakan tema gelap (#0F172A), jadi tetap konsisten di light maupun dark mode */}
            <aside
                className={`fixed inset-y-0 left-0 z-20 hidden md:flex flex-col h-full bg-[#0F172A] border-r border-[#1E293B] transition-all duration-300 ${
                    isSidebarCollapsed ? "w-20" : "w-64"
                }`}
            >
                <SidebarContent
                    isSidebarCollapsed={isSidebarCollapsed}
                    setIsSidebarCollapsed={setIsSidebarCollapsed}
                    store={store}
                    storeMember={storeMember}
                    menuItems={menuItems}
                    pathname={pathname}
                    copyStoreCode={copyStoreCode}
                    isCopied={isCopied}
                    storeSlug={store.slug}
                />
            </aside>

            {/* 2. Main Area: Topbar and Content Wrapper */}
            <div
                className={`flex flex-col flex-1 h-full overflow-hidden transition-all duration-300 pl-0 ${
                    isSidebarCollapsed ? "md:pl-20" : "md:pl-64"
                }`}
            >
                {/* Topbar/Header */}
                <header className="flex items-center justify-between h-18 px-4 md:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
                    {/* Bagian Kiri Topbar: Tombol Hamburger Mobile + Judul Halaman */}
                    <div className="flex items-center gap-4">
                        {/* Hamburger Button menggunakan Shadcn UI Sheet */}
                        <div className="md:hidden">
                            <Sheet
                                open={isMobileMenuOpen}
                                onOpenChange={setIsMobileMenuOpen}
                            >
                                <SheetTrigger asChild>
                                    <button className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                        <Menu className="w-6 h-6" />
                                    </button>
                                </SheetTrigger>
                                <SheetContent
                                    side="left"
                                    className="p-0 w-64 bg-[#0F172A] border-r border-[#1E293B]"
                                >
                                    <SidebarContent
                                        isSidebarCollapsed={false}
                                        setIsSidebarCollapsed={() => {}}
                                        store={store}
                                        storeMember={storeMember}
                                        menuItems={menuItems}
                                        pathname={pathname}
                                        copyStoreCode={copyStoreCode}
                                        isCopied={isCopied}
                                        storeSlug={store.slug}
                                        onItemClick={() =>
                                            setIsMobileMenuOpen(false)
                                        }
                                    />
                                </SheetContent>
                            </Sheet>
                        </div>

                        <div>
                            <h2 className="text-base md:text-lg font-bold text-slate-800 dark:text-slate-100 capitalize tracking-tight truncate max-w-[180px] sm:max-w-none">
                                {title}
                            </h2>
                        </div>
                    </div>

                    {/* Bagian Kanan Topbar: Theme Toggle & Profil Dropdown */}
                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <div className="relative">
                            <button
                                onClick={() =>
                                    setIsUserMenuOpen(!isUserMenuOpen)
                                }
                                className="flex items-center gap-2 md:gap-3 p-1.5 pr-2 md:pr-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                            >
                                <div className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-black shrink-0 border border-blue-100 dark:border-blue-900/50">
                                    {profile.avatarUrl ? (
                                        <img
                                            src={profile.avatarUrl}
                                            alt={profile.fullName}
                                            className="w-full h-full object-cover rounded-xl"
                                        />
                                    ) : (
                                        <User className="w-4 h-4" />
                                    )}
                                </div>
                                <span className="hidden sm:inline font-bold text-sm text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                                    {profile.fullName}
                                </span>
                            </button>

                            {/* User Dropdown overlay */}
                            {isUserMenuOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-30"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    />
                                    <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl shadow-slate-100/60 dark:shadow-black/40 z-40 py-2 overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200">
                                        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-800">
                                            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                                Nama Akun
                                            </p>
                                            <p className="font-bold text-slate-700 dark:text-slate-200 text-sm truncate mt-0.5">
                                                {profile.fullName}
                                            </p>
                                        </div>

                                        <Button
                                            asChild
                                            size="sm"
                                            variant="ghost"
                                            className="flex items-center gap-3 w-full justify-start px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                                        >
                                            <Link
                                                href="/stores"
                                                onClick={() =>
                                                    setIsUserMenuOpen(false)
                                                }
                                            >
                                                <ArrowLeftRight className="h-4 w-4" />
                                                <span>Ganti Toko</span>
                                            </Link>
                                        </Button>

                                        <Button
                                            asChild
                                            size="sm"
                                            variant="ghost"
                                            className="flex items-center gap-3 w-full justify-start px-4 py-3 text-sm text-slate-800 dark:text-slate-200 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                                        >
                                            <Link
                                                href={`/stores/${store.slug}/checkout`}
                                                onClick={() =>
                                                    setIsUserMenuOpen(false)
                                                }
                                            >
                                                <ShoppingCart className="h-4 w-4" />
                                                <span>Kasir</span>
                                            </Link>
                                        </Button>

                                        <Button
                                            asChild
                                            size="sm"
                                            variant="ghost"
                                            className="flex items-center gap-3 w-full justify-start px-4 py-3 text-sm text-slate-800 dark:text-slate-200 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white"
                                        >
                                            <Link
                                                href={`/stores/${store.slug}/settings`}
                                                onClick={() =>
                                                    setIsUserMenuOpen(false)
                                                }
                                            >
                                                <Settings className="h-4 w-4" />
                                                <span>Pengaturan</span>
                                            </Link>
                                        </Button>

                                        <button
                                            onClick={() => {
                                                setIsUserMenuOpen(false);
                                                handleLogout();
                                            }}
                                            className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50/50 dark:hover:bg-red-950/40 transition-colors font-bold border-t border-slate-50 dark:border-slate-800 text-left"
                                        >
                                            <LogOut className="w-4 h-4 text-red-500 dark:text-red-400" />
                                            <span>Keluar Akun</span>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-slate-50/60 dark:bg-slate-950 p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
}
