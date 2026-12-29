"use client";

import { useRef, useState } from "react";
import { useCategories } from "../hooks/use-categories";
import { useDebounce } from "@/hooks/use-debounce";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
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
    Loader2,
    ChevronLeft,
    ChevronRight,
    Search,
    Edit2,
    Trash2,
    X,
    Plus,
} from "lucide-react";
import { useCategoryMutations } from "../hooks/use-category-mutation";
import { redirect } from "next/navigation";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { getErrorMessage } from "@/utils";
import Link from "next/link";

export function CategoryTable({ storeSlug }: { storeSlug: string }) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const [sort, setSort] = useState("createdAt-desc");
    const { deleteCategory, isDeleting } = useCategoryMutations(storeSlug);

    const inputRef = useRef<HTMLInputElement>(null);
    const handleClearSearch = () => {
        setSearch("");
        inputRef.current?.focus();
    };

    async function handleDelete(id: string) {
        try {
            await deleteCategory(id);
        } catch (err) {
            console.error("Error delete category :", getErrorMessage(err));
        }
    }

    async function handleEdit(id: string) {
        // await checkPermission("1", "membership", "edit");
        redirect(`/stores/${storeSlug}/categories/${id}/edit`);
    }

    // Debounce pencarian agar tidak membebani database
    const debouncedSearch = useDebounce(search, 400);
    const [sortBy, sortOrder] = sort.split("-") as [
        "name" | "createdAt",
        "asc" | "desc",
    ];

    // Ambil data menggunakan Hook React Query
    const { data, isLoading } = useCategories({
        storeSlug,
        search: debouncedSearch,
        page,
        limit,
        sortBy,
        sortOrder,
    });

    // Ekstrak data dengan fallback nilai default yang aman agar TIDAK EROR saat ganti halaman
    const items = data?.items ?? [];
    const pagination = data?.pagination ?? {
        page: 1,
        totalPages: 1,
        totalItems: 0,
    };

    function numberList(index: number) {
        return limit * (page - 1) + (index + 1);
    }

    return (
        <div className="space-y-4 w-full">
            <div className="flex flex-col sm:flex-row gap-2 justify-between items-stretch sm:items-center w-full">
                {/* Input Pencarian (lebih pendek & ramping) */}
                <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                        ref={inputRef}
                        placeholder="Cari nama kategori..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className="pl-8 pr-8 h-8 text-sm rounded-xl w-full border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:ring-ring dark:bg-card dark:border-border"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={handleClearSearch}
                            title="Hapus pencarian"
                            aria-label="Hapus pencarian"
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    )}
                </div>

                {/* Pembungkus Button + Select */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                    <Button
                        asChild
                        className="w-full sm:w-auto h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white shadow-sm shrink-0"
                    >
                        <Link
                            href={`/stores/${storeSlug}/categories/create`}
                            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                            <Plus className="h-3.5 w-3.5 shrink-0" />
                            <span className="text-xs font-medium tracking-tight">
                                Tambah Kategori
                            </span>
                        </Link>
                    </Button>

                    <Select
                        value={sort}
                        onValueChange={(v) => {
                            setSort(v);
                            setPage(1);
                        }}
                    >
                        <SelectTrigger className="w-full sm:w-36 h-8 text-xs rounded-lg border-border bg-card text-foreground focus-visible:ring-ring dark:bg-card dark:border-border dark:hover:bg-muted">
                            <SelectValue />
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
                            <SelectItem value="name-asc" className="text-xs">
                                Nama (A-Z)
                            </SelectItem>
                            <SelectItem value="name-desc" className="text-xs">
                                Nama (Z-A)
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* DATA TABLE */}
            <div className="border rounded-md bg-card min-h-[200px] flex flex-col justify-between">
                {isLoading ? (
                    <div className="flex flex-1 items-center justify-center p-8">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                ) : (
                    <Table>
                        <TableHeader className="bg-blue-400 dark:bg-sky-500 font-bold">
                            <TableRow>
                                <TableHead className="w-1/12 text-center">
                                    #
                                </TableHead>
                                <TableHead className="w-1/6">
                                    Nama Kategori
                                </TableHead>
                                <TableHead className="w-1/6">Slug</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                <TableHead className="w-1/6 text-center">
                                    Aksi
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={3}
                                        className="text-center py-8 text-muted-foreground"
                                    >
                                        Tidak ada kategori ditemukan.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                items.map((cat, index) => (
                                    <TableRow key={cat.id}>
                                        <TableCell className="text-center">
                                            {numberList(index)}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {cat.name}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {cat.slug}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {cat.description || "-"}
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                onClick={() =>
                                                    handleEdit(cat.id)
                                                }
                                                variant="ghost"
                                                size="sm"
                                                className="rounded-lg bg-amber-400 hover:bg-amber-500 hover:cursor-pointer text-white"
                                            >
                                                <Edit2 className="h-4 w-4 mr-2" />
                                                Ubah
                                            </Button>
                                            <DeleteConfirmDialog
                                                onConfirm={() =>
                                                    handleDelete(cat.id)
                                                }
                                                isDeleting={isDeleting}
                                                title="Apakah anda yakin menghapus kategori"
                                                description="Semua produk di dalamnya menjadi tanpa kategori"
                                                triggerButton={
                                                    <Button
                                                        className="rounded-lg bg-pink-600 hover:bg-pink-700 hover:cursor-pointer text-white"
                                                        variant="ghost"
                                                        size="sm"
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                        Hapus
                                                    </Button>
                                                }
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                )}

                {/* PAGINATION CONTROLS */}
                <div className="flex items-center justify-between p-4 border-t bg-muted/20">
                    <span className="text-xs text-muted-foreground">
                        Total: {pagination.totalItems} data
                    </span>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((p) => p - 1)}
                            disabled={page <= 1 || isLoading}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-xs font-medium">
                            Hal {pagination.page} / {pagination.totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={
                                page >= pagination.totalPages || isLoading
                            }
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
