"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useCartStore } from "@/features/cashier/store/useCartStore";
import { ProductCard } from "@/features/cashier/components/ProductCard";
import { CartItemRow } from "@/features/cashier/components/CartItemRow";
import { PaymentModal } from "@/features/cashier/components/PaymentModal";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ArrowUp, Loader2, Search, ShoppingCart, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useCategoryList } from "@/features/category/hooks/use-categories";
import { useProfile } from "@/features/user/hooks/use-profile";
import CashierHeader from "./CashierHeader";
import { ProfileRow } from "@/db/schema";
import LoadingSection from "@/components/shared/LoadingSection";
import EmptySection from "@/components/shared/EmptySection";
import { useInView } from "@/hooks/use-in-view"; // Import hook useInView milikmu
import { useInfiniteProducts } from "@/features/product/hooks/use-infinite-products";
import ScrollContainer from "react-indiana-drag-scroll";
import { DiscountModal } from "./DiscountModal";
import { useStoreSettings } from "@/features/store/hooks/use-store-settings";
import { CartSummarySection } from "./CartSummarySection";
import { DEFAULT_CURRENCY } from "@/types";
import { CustomerSelector } from "@/features/customers/components/CustomerSelector";
import { normalizeRate } from "@/utils/calculation";
import { VoiceMicButton } from "@/components/shared/VoiceMicButton";

interface Props {
    storeSlug: string;
}

export default function CashierClientView({ storeSlug }: Props) {
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("createdAt-desc");
    const debouncedSearch = useDebounce(search, 400);
    const [sortBy, sortOrder] = sort.split("-") as [
        "name" | "createdAt",
        "asc" | "desc",
    ];
    const [categoryId, setCategoryId] = useState("all");

    const inputRef = useRef<HTMLInputElement>(null);
    const handleClearSearch = () => {
        setSearch("");
        inputRef.current?.focus();
    };

    // Implementasi diskon, tax dan service charge yang telah diatur sesuai kebijakan toko
    const { data: settingsData } = useStoreSettings(storeSlug);
    const settings = settingsData?.settings;

    // Contoh setting toko (dari props / hook storeSettings):
    const taxEnabled = settings?.taxEnabled ?? false;
    const taxName = taxEnabled ? (settings?.taxName ?? "") : "";
    const taxRate = taxEnabled ? normalizeRate(settings?.taxRate) : 0;

    const serviceChargeEnabled = settings?.serviceChargeEnabled ?? false;
    const serviceChargeRate = serviceChargeEnabled
        ? normalizeRate(settings?.serviceChargeRate)
        : 0;

    const roundingMode = settings?.roundingMode ?? "none";
    const allowCustomPrice = settings?.allowCustomPrice ?? false;
    const requireCustomerForOrder = settings?.requireCustomerForOrder ?? false;

    const allowManualDiscount = settings?.allowManualDiscount ?? false;
    const maxDiscountPercent = settings?.maxDiscountPercent ?? 100;

    const currencyCode = settings?.currencyCode ?? DEFAULT_CURRENCY;

    const handleDiscount = () => {
        if (!allowManualDiscount || cart.length === 0) return;
        setIsDiscountOpen(true);
    };

    const {
        cart,
        clearCart,
        getTotals,
        isSheetOpen,
        setSheetOpen,
        discountPercent,
        setDiscountPercent,
    } = useCartStore();
    // const { subTotal, discountAmount, grandTotal } = getTotals();
    const {
        subTotal,
        effectiveDiscountPercent,
        discountAmount,
        serviceChargeAmount,
        taxAmount,
        roundingAmount,
        grandTotal,
    } = getTotals({
        allowManualDiscount,
        maxDiscountPercent,
        taxEnabled,
        taxRate,
        serviceChargeEnabled,
        serviceChargeRate,
        roundingMode,
    });

    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    // Tambahkan di state CashierClientView:
    const [isDiscountOpen, setIsDiscountOpen] = useState(false);

    const { data: profileResponse } = useProfile();
    const defaultProfile: ProfileRow = {
        id: "",
        fullName: "",
        avatarUrl: null,
        phoneNumber: null,
        createdAt: null,
        updatedAt: null,
        deletedAt: null,
        lastActiveStoreId: null,
    };
    const profile = profileResponse?.data ?? defaultProfile;

    const { data: categoryList } = useCategoryList(storeSlug);
    const categories = [{ id: "all", name: "Semua" }, ...(categoryList ?? [])];

    // 1. Panggil useProducts versi Infinite Query
    const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
        useInfiniteProducts({
            storeSlug,
            categoryId,
            search: debouncedSearch,
            limit: 8,
            sortBy,
            sortOrder,
        });

    // Menggabungkan semua array items dari setiap page menjadi satu array tunggal
    const products = data?.pages.flatMap((page) => page?.items ?? []) ?? [];

    // 2. Pasang Intersection Observer lewat useInView
    const { sentinelRef, inView } = useInView({
        rootMargin: "100px",
    });

    // 3. Effect untuk Infinite Scroll
    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    // Ref biasa untuk menyimpan node elemen agar bisa dipanggil fungsi scrollToTop
    const scrollContainerNode = useRef<HTMLDivElement | null>(null);
    const [showBackToTop, setShowBackToTop] = useState(false);

    // 1. Callback Ref untuk otomatis memasang listener saat elemen scroll terpasang ke DOM
    const scrollContainerRef = useCallback((node: HTMLDivElement | null) => {
        if (node !== null) {
            scrollContainerNode.current = node;

            const handleScroll = () => {
                // console.log("Current Scroll Top:", node.scrollTop);

                if (node.scrollTop > 500) {
                    setShowBackToTop(true);
                } else {
                    setShowBackToTop(false);
                }
            };

            // Pasang listener langsung begitu elemen di-render ke DOM
            node.addEventListener("scroll", handleScroll);

            // (Opsional) Langsung jalankan sekali untuk cek posisi awal
            handleScroll();
        }
    }, []);

    // 2. Fungsi Smooth Scroll ke Atas
    const scrollToTop = () => {
        scrollContainerNode.current?.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    return (
        <div className="flex h-dvh w-screen flex-col bg-background text-foreground overflow-hidden">
            <CashierHeader profile={profile} />

            <div className="grid flex-1 grid-cols-12 overflow-hidden p-3 lg:p-4 gap-4">
                {/* KATALOG PRODUK */}
                <div className="relative col-span-12 lg:col-span-7 flex flex-col bg-card rounded-xl border shadow-sm p-4 overflow-hidden h-full">
                    {/* SEARCH BAR */}
                    <div className="relative mb-3 shrink-0">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            ref={inputRef}
                            value={search}
                            type="text"
                            placeholder="Cari nama produk..."
                            className="pl-9 pr-20 py-5 bg-muted/50"
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            {search && (
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    title="Hapus pencarian"
                                    aria-label="Hapus pencarian"
                                    className="rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                            <VoiceMicButton
                                fieldName="search"
                                fieldType="text"
                                setValue={(_field: string, value: unknown) =>
                                    setSearch(String(value))
                                }
                                storeSlug={storeSlug}
                            />
                        </div>
                    </div>

                    {/* KATEGORI */}
                    <ScrollContainer className="flex gap-2 overflow-x-auto pb-3 shrink-0 scrollbar-none">
                        {categories.map((cat) => {
                            const isActive = cat.id === categoryId;
                            return (
                                <Button
                                    key={cat.id}
                                    onClick={() => setCategoryId(cat.id)}
                                    variant={isActive ? "default" : "outline"}
                                    className="rounded-full shrink-0 text-xs px-4"
                                >
                                    {cat.name}
                                </Button>
                            );
                        })}
                    </ScrollContainer>

                    {/* KONTEN UTAMA PRODUK */}
                    {isLoading ? (
                        <div className="flex-1 flex justify-center items-center">
                            <LoadingSection />
                        </div>
                    ) : products.length < 1 ? (
                        <div className="flex-1 flex justify-center items-center">
                            <EmptySection />
                        </div>
                    ) : (
                        /* KONTENER SCROLL PRODUK (Ditambahkan Ref) */
                        <div
                            ref={scrollContainerRef}
                            className="relative flex-1 overflow-y-auto pr-1"
                        >
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 items-start">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        currencyCode={currencyCode}
                                    />
                                ))}
                            </div>

                            {/* ELEMEN SENTINEL */}
                            <div
                                ref={sentinelRef}
                                className="h-12 w-full flex items-center justify-center my-2"
                            >
                                {isFetchingNextPage && (
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                        <span>Memuat produk lainnya...</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TOMBOL BACK TO TOP (FLOATING) */}
                    {showBackToTop && (
                        <Button
                            onClick={scrollToTop}
                            size="icon"
                            className="absolute bottom-6 right-6 rounded-full shadow-lg z-20 animate-in fade-in zoom-in duration-200"
                            title="Kembali ke atas"
                        >
                            <ArrowUp className="h-5 w-5" />
                        </Button>
                    )}
                </div>

                {/* SIDEBAR KERANJANG (DESKTOP) */}
                <div className="hidden lg:flex lg:col-span-5 flex-col gap-4 overflow-hidden min-h-0">
                    <div className="flex-1 bg-card rounded-xl border shadow-sm p-4 flex flex-col overflow-hidden min-h-0">
                        <div className="flex items-center justify-between border-b pb-2 mb-2">
                            <span className="font-semibold text-sm flex items-center gap-2">
                                <ShoppingCart className="h-4 w-4" /> Keranjang (
                                {cart.reduce((a, c) => a + c.quantity, 0)})
                            </span>
                            <div>
                                {allowManualDiscount && cart.length > 0 && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        disabled={cart.length === 0}
                                        className="text-xs text-teal-600 h-7 px-2"
                                        onClick={handleDiscount}
                                    >
                                        {discountPercent > 0
                                            ? "Ubah Diskon"
                                            : "Atur Diskon"}
                                    </Button>
                                )}
                                {cart.length > 0 && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-xs text-destructive h-7"
                                        onClick={clearCart}
                                    >
                                        Bersihkan
                                    </Button>
                                )}
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto pr-1">
                            {cart.map((item) => (
                                <CartItemRow
                                    key={item.id}
                                    item={item}
                                    allowCustomPrice={allowCustomPrice}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="bg-card rounded-xl border shadow-sm p-4 space-y-3">
                        <div className="bg-card rounded-xl border shadow-sm p-4 space-y-3">
                            <CartSummarySection
                                currencyCode={currencyCode}
                                subTotal={subTotal}
                                effectiveDiscountPercent={
                                    effectiveDiscountPercent
                                }
                                discountAmount={discountAmount}
                                serviceChargeEnabled={serviceChargeEnabled}
                                serviceChargeRate={serviceChargeRate}
                                serviceChargeAmount={serviceChargeAmount}
                                taxEnabled={taxEnabled}
                                taxName={taxName}
                                taxRate={taxRate}
                                taxAmount={taxAmount}
                                roundingAmount={roundingAmount}
                                grandTotal={grandTotal}
                            />
                            <div className="pt-2 border-t">
                                <CustomerSelector
                                    storeSlug={storeSlug}
                                ></CustomerSelector>
                            </div>
                            <Button
                                size="lg"
                                className="w-full font-bold cursor-pointer"
                                disabled={cart.length === 0}
                                onClick={() => setIsPaymentOpen(true)}
                            >
                                Lakukan Pembayaran
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* MOBILE BOTTOM NAV */}
            <div className="lg:hidden flex items-center justify-between p-3 bg-card border-t shrink-0">
                <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">
                        Total Belanja
                    </span>
                    <span className="text-lg font-black text-emerald-500">
                        Rp {grandTotal.toLocaleString("id-ID")}
                    </span>
                </div>

                <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
                    <SheetTrigger asChild>
                        <Button className="font-bold gap-2">
                            <ShoppingCart className="h-4 w-4" /> Keranjang (
                            {cart.reduce((a, c) => a + c.quantity, 0)})
                        </Button>
                    </SheetTrigger>
                    <SheetContent
                        side="bottom"
                        className="h-[85dvh] max-h-[85dvh] rounded-t-2xl !flex !flex-col !overflow-hidden p-4 gap-0"
                    >
                        {/* 1. HEADER KERANJANG (Terkunci di atas) */}
                        <SheetHeader className="border-b pb-2 shrink-0">
                            <div className="flex items-right justify-between">
                                <SheetTitle className="text-sm font-bold flex items-center gap-2">
                                    <ShoppingCart className="h-4 w-4" />{" "}
                                    Keranjang (
                                    {cart.reduce((a, c) => a + c.quantity, 0)})
                                </SheetTitle>
                                <div className="flex items-center gap-1">
                                    {allowManualDiscount && cart.length > 0 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={cart.length === 0}
                                            className="text-xs text-teal-600 h-7 px-2"
                                            onClick={handleDiscount}
                                        >
                                            {discountPercent > 0
                                                ? "Ubah Diskon"
                                                : "Atur Diskon"}
                                        </Button>
                                    )}
                                    {cart.length > 0 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-xs text-destructive h-7 px-2"
                                            onClick={clearCart}
                                        >
                                            Bersihkan
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <SheetDescription className="sr-only">
                                Daftar item belanja di keranjang kasir
                            </SheetDescription>
                        </SheetHeader>

                        {/* 2. AREA SCROLL ITEM KERANJANG */}
                        <div
                            data-vaul-no-drag
                            className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y py-2 pr-1"
                        >
                            {cart.map((item) => (
                                <CartItemRow
                                    key={item.id}
                                    item={item}
                                    allowCustomPrice={allowCustomPrice}
                                />
                            ))}
                        </div>

                        {/* 3. RINGKASAN HARGA (Satu wrapper saja, terkunci di bawah) */}
                        <div className="border-t pt-3 space-y-3 shrink-0 bg-background">
                            <CartSummarySection
                                currencyCode={currencyCode}
                                subTotal={subTotal}
                                effectiveDiscountPercent={
                                    effectiveDiscountPercent
                                }
                                discountAmount={discountAmount}
                                serviceChargeEnabled={serviceChargeEnabled}
                                serviceChargeRate={serviceChargeRate}
                                serviceChargeAmount={serviceChargeAmount}
                                taxEnabled={taxEnabled}
                                taxName={taxName}
                                taxRate={taxRate}
                                taxAmount={taxAmount}
                                roundingAmount={roundingAmount}
                                grandTotal={grandTotal}
                            />
                            <div className="pt-2 border-t">
                                <CustomerSelector
                                    storeSlug={storeSlug}
                                ></CustomerSelector>
                            </div>
                            <Button
                                size="lg"
                                className="w-full font-bold py-5 rounded-xl"
                                disabled={cart.length === 0}
                                onClick={() => setIsPaymentOpen(true)}
                            >
                                Lakukan Pembayaran
                            </Button>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>

            {/* GLOBAL PAYMENT DIALOG */}
            <PaymentModal
                profile={profile}
                storeSlug={storeSlug}
                currencyCode={currencyCode}
                isOpen={isPaymentOpen}
                onOpenChange={setIsPaymentOpen}
                requireCustomerForOrder={requireCustomerForOrder}
            />

            <DiscountModal
                key={isDiscountOpen ? "discount-open" : "discount-closed"}
                isOpen={isDiscountOpen}
                onOpenChange={setIsDiscountOpen}
                subTotal={subTotal}
                maxDiscountPercent={maxDiscountPercent}
                currentDiscountPercent={discountPercent}
                onApplyDiscount={setDiscountPercent}
            />

            {/* SECTION DEBUGGING CART (Hapus atau beri komentar jika sudah produksi) */}
            {/* <div className="col-span-12 mt-6 p-4 bg-slate-950 text-slate-200 rounded-xl border border-slate-800 font-mono text-xs shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <span className="font-bold text-amber-400">
                        🛠️ DEBUGGER: useCartStore Local State
                    </span>
                    <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                        Total Jenis Item: {cart.length}
                    </span>
                </div>
                {cart.length === 0 ? (
                    <p className="text-slate-500 italic">
                        [] Array keranjang kosong. Silakan tambah produk...
                    </p>
                ) : (
                    <pre className="overflow-x-auto max-h-60 overflow-y-auto scrollbar-thin">
                        {JSON.stringify(cart, null, 2)}
                    </pre>
                )}
            </div> */}
        </div>
    );
}
