"use client";

import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useProducts } from "@/features/product/hooks/use-products";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Search,
    Plus,
    LayoutGrid,
    List,
    ArrowDownWideNarrowIcon,
    SlidersHorizontal,
    Palette,
    X,
} from "lucide-react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { redirect } from "next/navigation";
import { useProductMutations } from "../hooks/use-product-mutations";
import { ToastTrigger } from "@/components/shared/ToastTrigger";
import { getErrorMessage } from "@/utils";
import ProductGrid from "./ProductGrid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductTable from "./ProductTable";
import PaginationSection from "@/components/shared/PaginationSection";
import { useCategoryList } from "@/features/category/hooks/use-categories";
import LoadingSection from "@/components/shared/LoadingSection";
import { StoreSettings } from "@/features/store/types/store-settings";

interface ProductTableProps {
    storeSlug: string;
    settings: StoreSettings | null;
}

export function ProductList({ storeSlug, settings }: ProductTableProps) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [sort, setSort] = useState("createdAt-desc");
    const debouncedSearch = useDebounce(search, 400);
    const [sortBy, sortOrder] = sort.split("-") as [
        "name" | "createdAt",
        "asc" | "desc",
    ];

    const inputRef = useRef<HTMLInputElement>(null);
    const handleClearSearch = () => {
        setSearch("");
        inputRef.current?.focus();
    };

    const [categoryId, setCategoryId] = useState("all");
    const { data: categoryList } = useCategoryList(storeSlug);
    const categories = [
        { id: "all", name: "Semua Kategori" }, // Object mock untuk me-reset filter
        ...(categoryList ?? []),
    ];

    const { data, isLoading } = useProducts({
        storeSlug,
        search: debouncedSearch,
        categoryId,
        page,
        limit: 8,
        sortBy,
        sortOrder,
    });

    const items = data?.items ?? [];
    const pagination = data?.pagination ?? {
        page: 1,
        limit: 8,
        totalItems: 0,
        totalPages: 1,
    };

    function numberList(index: number) {
        return limit * (page - 1) + (index + 1);
    }

    function handleEdit(id: string) {
        redirect(`/stores/${storeSlug}/products/${id}/edit`);
    }

    const { deleteProduct, isDeleting } = useProductMutations(storeSlug);

    async function handleDelete(id: string) {
        try {
            await deleteProduct(id);
        } catch (err) {
            console.log("Error delete : ", getErrorMessage(err));
        }
    }

    function handleDetail(id: string) {
        redirect(`/stores/${storeSlug}/products/${id}`);
    }

    return (
        <main>
            <Suspense fallback={null}>
                <ToastTrigger />
            </Suspense>
            <div className="space-y-4 w-full">
                <Tabs defaultValue="grid" className="w-full">
                    <div className="flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
                        {/* KIRI: Search Bar + Desktop Filters */}
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            {/* 🔍 SEARCH BAR */}
                            <div className="relative flex-1 min-w-0 sm:max-w-64 lg:max-w-64">
                                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    ref={inputRef}
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Cari nama atau merk produk..."
                                    className="h-8 pl-8 pr-8 text-sm rounded-xl w-full border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:ring-ring dark:bg-card dark:border-border"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={handleClearSearch}
                                        title="Hapus pencarian"
                                        aria-label="Hapus pencarian"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* 💻 DESKTOP FILTERS (muncul mulai lg ke atas) */}
                            <div className="hidden lg:flex items-center gap-2 shrink-0">
                                <Select
                                    value={sort}
                                    onValueChange={(value) => {
                                        setSort(value);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger className="h-9 w-40 text-xs rounded-lg border-border bg-card text-foreground focus-visible:ring-ring dark:bg-card dark:border-border dark:hover:bg-muted">
                                        <div className="flex items-center gap-2 truncate">
                                            <ArrowDownWideNarrowIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                            <SelectValue placeholder="Urutkan" />
                                        </div>
                                    </SelectTrigger>

                                    <SelectContent className="rounded-lg">
                                        <SelectItem
                                            value="createdAt-desc"
                                            className="text-xs"
                                        >
                                            Terbaru
                                        </SelectItem>
                                        <SelectItem
                                            value="createdAt-asc"
                                            className="text-xs"
                                        >
                                            Terlama
                                        </SelectItem>
                                        <SelectItem
                                            value="name-asc"
                                            className="text-xs"
                                        >
                                            Nama A-Z
                                        </SelectItem>
                                        <SelectItem
                                            value="name-desc"
                                            className="text-xs"
                                        >
                                            Nama Z-A
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={categoryId}
                                    onValueChange={(value) => {
                                        setCategoryId(value);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger className="h-9 w-40 text-xs rounded-lg border-border bg-card text-foreground focus-visible:ring-ring dark:bg-card dark:border-border dark:hover:bg-muted">
                                        <div className="flex items-center gap-2 truncate">
                                            <Palette className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                            <SelectValue placeholder="Kategori" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent className="rounded-lg">
                                        {categories.map((option) => (
                                            <SelectItem
                                                key={option.id}
                                                value={option.id}
                                                className="text-xs"
                                            >
                                                {option.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* KANAN: Mobile Filter + View Switcher + Tambah Produk */}
                        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                            <div className="flex items-center gap-2">
                                {/* 📱 MOBILE FILTER TRIGGER (muncul di bawah lg) */}
                                <div className="lg:hidden">
                                    <Sheet>
                                        <SheetTrigger asChild>
                                            <Button
                                                size="sm"
                                                className="h-9 px-3 rounded-lg gap-1.5 border-border bg-card text-foreground hover:bg-muted"
                                            >
                                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                                <span className="text-xs font-medium">
                                                    Filter
                                                </span>
                                            </Button>
                                        </SheetTrigger>
                                        <SheetContent
                                            side="bottom"
                                            className="rounded-t-2xl p-6"
                                        >
                                            <SheetHeader className="text-left mb-0">
                                                <SheetTitle className="text-base font-semibold tracking-tight">
                                                    Filter & Sortir
                                                </SheetTitle>
                                                <SheetDescription className="text-xs">
                                                    Pencarian produk lebih mudah
                                                </SheetDescription>
                                            </SheetHeader>

                                            <div className="flex flex-col gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-medium text-slate-500">
                                                        Urutkan Berdasarkan
                                                    </label>
                                                    <Select
                                                        value={sort}
                                                        onValueChange={(
                                                            value,
                                                        ) => {
                                                            setSort(value);
                                                            setPage(1);
                                                        }}
                                                    >
                                                        <SelectTrigger className="w-full h-10 rounded-lg border-slate-200 bg-slate-50/40">
                                                            <div className="flex items-center gap-2">
                                                                <ArrowDownWideNarrowIcon className="h-4 w-4 text-slate-400 shrink-0" />
                                                                <SelectValue placeholder="Urutkan" />
                                                            </div>
                                                        </SelectTrigger>
                                                        <SelectContent className="rounded-lg">
                                                            <SelectItem value="createdAt-desc">
                                                                Terbaru
                                                            </SelectItem>
                                                            <SelectItem value="createdAt-asc">
                                                                Terlama
                                                            </SelectItem>
                                                            <SelectItem value="name-asc">
                                                                Nama A-Z
                                                            </SelectItem>
                                                            <SelectItem value="name-desc">
                                                                Nama Z-A
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-medium text-slate-500">
                                                        Pilih Kategori
                                                    </label>
                                                    <Select
                                                        value={categoryId}
                                                        onValueChange={(
                                                            value,
                                                        ) => {
                                                            setCategoryId(
                                                                value,
                                                            );
                                                            setPage(1);
                                                        }}
                                                    >
                                                        <SelectTrigger className="w-full h-10 rounded-lg border-slate-200 bg-slate-50/40">
                                                            <div className="flex items-center gap-2">
                                                                <Palette className="h-4 w-4 text-slate-400 shrink-0" />
                                                                <SelectValue placeholder="Kategori" />
                                                            </div>
                                                        </SelectTrigger>
                                                        <SelectContent className="rounded-lg">
                                                            {categories.map(
                                                                (option) => (
                                                                    <SelectItem
                                                                        key={
                                                                            option.id
                                                                        }
                                                                        value={
                                                                            option.id
                                                                        }
                                                                    >
                                                                        {
                                                                            option.name
                                                                        }
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </SheetContent>
                                    </Sheet>
                                </div>

                                {/* Switcher Buttons */}
                                <TabsList className="inline-grid h-9 w-20 shrink-0 grid-cols-2 items-center rounded-lg border border-border/50 bg-muted p-1">
                                    <TabsTrigger
                                        value="grid"
                                        className="flex h-full w-full items-center justify-center rounded-md px-0 text-muted-foreground transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                                        aria-label="Tampilan Grid"
                                    >
                                        <LayoutGrid className="h-4 w-4" />
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="list"
                                        className="flex h-full w-full items-center justify-center rounded-md px-0 text-muted-foreground transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                                        aria-label="Tampilan List"
                                    >
                                        <List className="h-4 w-4" />
                                    </TabsTrigger>
                                </TabsList>
                            </div>

                            {/* Tambah Produk */}
                            <Button
                                asChild
                                className="h-9 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white shadow-sm shrink-0 whitespace-nowrap"
                            >
                                <Link
                                    href={`/stores/${storeSlug}/products/create`}
                                    className="inline-flex items-center justify-center gap-1.5"
                                >
                                    <Plus className="h-4 w-4 shrink-0" />
                                    <span className="text-xs font-semibold tracking-tight">
                                        Tambah Produk
                                    </span>
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <TabsContent value="grid" className="mt-0">
                        {isLoading ? (
                            <LoadingSection></LoadingSection>
                        ) : (
                            <ProductGrid
                                items={items}
                                handleDetail={handleDetail}
                                handleDelete={handleDelete}
                                handleEdit={handleEdit}
                                isDeleting={isDeleting}
                                settings={settings}
                            ></ProductGrid>
                        )}
                    </TabsContent>
                    <TabsContent value="list" className="mt-0">
                        <ProductTable
                            items={items}
                            numberList={numberList}
                            handleDelete={handleDelete}
                            handleEdit={handleEdit}
                            isDeleting={isDeleting}
                            settings={settings}
                        ></ProductTable>
                    </TabsContent>
                </Tabs>

                <div>
                    <PaginationSection
                        isLoading={isLoading}
                        pagination={pagination}
                        setPage={setPage}
                    ></PaginationSection>
                </div>

                {/* SECTION DEBUGGING CART (Hapus atau beri komentar jika sudah produksi) */}
                {/* <div className="col-span-12 mt-6 p-4 bg-slate-950 text-slate-200 rounded-xl border border-slate-800 font-mono text-xs shadow-inner">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                        <span className="font-bold text-amber-400">
                            🛠️ DEBUGGER: useCartStore Local State
                        </span>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                            Total Jenis Item: {items.length}
                        </span>
                    </div>
                    {items.length === 0 ? (
                        <p className="text-slate-500 italic">
                            [] Array keranjang kosong. Silakan tambah produk...
                        </p>
                    ) : (
                        <pre className="overflow-x-auto max-h-60 overflow-y-auto scrollbar-thin">
                            {JSON.stringify(items, null, 2)}
                        </pre>
                    )}
                </div> */}
            </div>
        </main>
    );
}
