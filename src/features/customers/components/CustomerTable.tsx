"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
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
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { getErrorMessage } from "@/utils";
import { useCustomers } from "../hooks/use-cutomers";
import { useCustomerMutations } from "../hooks/useCustomerMutations";
import Link from "next/link";

export function CustomerTable({ storeSlug }: { storeSlug: string }) {
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [sort, setSort] = useState("createdAt-desc");
    const { deleteCustomer, isDeletingCustomer } =
        useCustomerMutations(storeSlug);
    const inputRef = useRef<HTMLInputElement>(null);
    const handleClearSearch = () => {
        setSearch("");
        inputRef.current?.focus();
    };

    async function handleDelete(id: string) {
        try {
            await deleteCustomer(id);
        } catch (err) {
            console.error("Error delete customer :", getErrorMessage(err));
        }
    }

    function handleEdit(id: string) {
        router.push(`/stores/${storeSlug}/customers/${id}/edit`);
    }

    const debouncedSearch = useDebounce(search, 400);
    const [sortBy, sortOrder] = sort.split("-") as [
        "name" | "createdAt",
        "asc" | "desc",
    ];

    const { data, isLoading } = useCustomers({
        storeSlug,
        search: debouncedSearch,
        page,
        limit,
        sortBy,
        sortOrder,
    });
    // console.log(data);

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
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center w-full">
                <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                        placeholder="Cari nama, telepon, email..."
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

                <div className="w-full sm:w-auto flex justify-endflex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                    <Button
                        asChild
                        className="w-full sm:w-auto h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white shadow-sm shrink-0"
                    >
                        <Link
                            href={`/stores/${storeSlug}/customers/create`}
                            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                            <Plus className="h-3.5 w-3.5 shrink-0" />
                            <span className="text-xs font-medium tracking-tight">
                                Tambah Pelanggan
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
                        <SelectTrigger className="w-full sm:w-44 h-11 text-xs rounded-lg border-border bg-card text-foreground focus-visible:ring-ring dark:bg-card dark:border-border dark:hover:bg-muted">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="createdAt-desc">
                                Terbaru
                            </SelectItem>
                            <SelectItem value="createdAt-asc">
                                Terlama
                            </SelectItem>
                            <SelectItem value="name-asc">Nama (A-Z)</SelectItem>
                            <SelectItem value="name-desc">
                                Nama (Z-A)
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* DATA TABLE */}
            <div className="rounded-xl border border-border/60 bg-card shadow-sm min-h-[380px] flex flex-col overflow-hidden">
                {isLoading ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-muted-foreground">
                        <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
                        <span className="text-sm font-medium">
                            Memuat data pelanggan...
                        </span>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center">
                        <p className="text-sm font-semibold text-foreground">
                            Tidak ada pelanggan ditemukan
                        </p>
                        <p className="text-xs text-muted-foreground max-w-xs">
                            Coba ubah kata kunci pencarian atau tambahkan
                            pelanggan baru.
                        </p>
                    </div>
                ) : (
                    <div className="flex-1">
                        {/* 1. MOBILE VIEW (< md): Card List yang lebih rapi & terstruktur */}
                        <div className="md:hidden p-3 space-y-3 bg-muted/20">
                            {items.map((customer, index) => (
                                <div
                                    key={customer.id}
                                    className="rounded-xl border border-border/70 bg-card shadow-sm overflow-hidden"
                                >
                                    {/* Header Card dengan aksen warna sky senada dengan tabel */}
                                    <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-sky-400 dark:bg-sky-500 text-white">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-md bg-white/20 text-[11px] font-bold tabular-nums">
                                                {numberList(index)}
                                            </span>
                                            <h3 className="font-semibold text-sm truncate">
                                                {customer.name}
                                            </h3>
                                        </div>
                                    </div>

                                    {/* Body Card: Info tersusun rapi dalam baris label - value */}
                                    <div className="p-4 space-y-2.5 text-sm">
                                        <div className="grid grid-cols-[90px_1fr] gap-2">
                                            <span className="text-xs font-medium text-muted-foreground">
                                                No. Telepon
                                            </span>
                                            <span className="text-xs font-medium text-foreground tabular-nums">
                                                {customer.phone || "-"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-[90px_1fr] gap-2">
                                            <span className="text-xs font-medium text-muted-foreground">
                                                Email
                                            </span>
                                            <span className="text-xs text-foreground truncate">
                                                {customer.email || "-"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-[90px_1fr] gap-2">
                                            <span className="text-xs font-medium text-muted-foreground">
                                                Alamat
                                            </span>
                                            <span className="text-xs text-foreground leading-relaxed">
                                                {customer.address || "-"}
                                            </span>
                                        </div>

                                        {customer.notes && (
                                            <div className="grid grid-cols-[90px_1fr] gap-2 pt-2 border-t border-border/50">
                                                <span className="text-xs font-medium text-muted-foreground">
                                                    Catatan
                                                </span>
                                                <span className="text-xs text-muted-foreground leading-relaxed">
                                                    {customer.notes}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer Card: Tombol aksi sejajar & rapi */}
                                    <div className="flex items-center justify-end gap-2 px-4 py-2.5 border-t border-border/50 bg-muted/20">
                                        <Button
                                            onClick={() =>
                                                handleEdit(customer.id)
                                            }
                                            variant="ghost"
                                            size="sm"
                                            className="rounded-lg bg-amber-400 hover:bg-amber-500 hover:cursor-pointer text-white hover:text-white h-8 px-3"
                                        >
                                            <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                                            Ubah
                                        </Button>
                                        <DeleteConfirmDialog
                                            onConfirm={() =>
                                                handleDelete(customer.id)
                                            }
                                            isDeleting={isDeletingCustomer}
                                            title="Apakah anda yakin menghapus pelanggan?"
                                            description="Data pelanggan ini akan dihapus secara permanen."
                                            triggerButton={
                                                <Button
                                                    className="rounded-lg bg-pink-600 hover:bg-pink-700 hover:cursor-pointer text-white hover:text-white h-8 px-3"
                                                    variant="ghost"
                                                    size="sm"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                                                    Hapus
                                                </Button>
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 2. DESKTOP VIEW (>= md): Tabel dengan header sky & tombol solid */}
                        <div className="hidden md:block overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-sky-400 dark:bg-sky-500">
                                    <TableRow className="hover:bg-sky-400 dark:hover:bg-sky-500 border-b-0">
                                        <TableHead className="w-12 text-center text-white font-semibold">
                                            #
                                        </TableHead>
                                        <TableHead className="text-white font-semibold">
                                            Nama Pelanggan
                                        </TableHead>
                                        <TableHead className="text-white font-semibold">
                                            No. Telepon
                                        </TableHead>
                                        <TableHead className="text-white font-semibold">
                                            Email
                                        </TableHead>
                                        <TableHead className="text-white font-semibold">
                                            Alamat
                                        </TableHead>
                                        <TableHead className="text-white font-semibold">
                                            Catatan
                                        </TableHead>
                                        <TableHead className="w-60 text-center text-white font-semibold">
                                            Aksi
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.map((customer, index) => (
                                        <TableRow
                                            key={customer.id}
                                            className="transition-colors hover:bg-muted/40"
                                        >
                                            <TableCell className="text-center text-muted-foreground tabular-nums">
                                                {numberList(index)}
                                            </TableCell>
                                            <TableCell className="font-medium text-foreground">
                                                {customer.name}
                                            </TableCell>
                                            <TableCell className="tabular-nums whitespace-nowrap">
                                                {customer.phone || "-"}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground max-w-[200px] truncate">
                                                {customer.email || "-"}
                                            </TableCell>
                                            <TableCell
                                                className="text-muted-foreground max-w-[200px] truncate"
                                                title={
                                                    customer.address ||
                                                    undefined
                                                }
                                            >
                                                {customer.address || "-"}
                                            </TableCell>
                                            <TableCell
                                                className="text-muted-foreground max-w-[180px] truncate"
                                                title={
                                                    customer.notes || undefined
                                                }
                                            >
                                                {customer.notes || "-"}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <div className="inline-flex items-center justify-center gap-2">
                                                    <Button
                                                        onClick={() =>
                                                            handleEdit(
                                                                customer.id,
                                                            )
                                                        }
                                                        variant="ghost"
                                                        size="sm"
                                                        className="rounded-lg bg-amber-400 hover:bg-amber-500 hover:cursor-pointer text-white hover:text-white"
                                                    >
                                                        <Edit2 className="h-4 w-4 mr-2" />
                                                        Ubah
                                                    </Button>
                                                    <DeleteConfirmDialog
                                                        onConfirm={() =>
                                                            handleDelete(
                                                                customer.id,
                                                            )
                                                        }
                                                        isDeleting={
                                                            isDeletingCustomer
                                                        }
                                                        title="Apakah anda yakin menghapus pelanggan?"
                                                        description="Data pelanggan ini akan dihapus secara permanen."
                                                        triggerButton={
                                                            <Button
                                                                className="rounded-lg bg-pink-600 hover:bg-pink-700 hover:cursor-pointer text-white hover:text-white"
                                                                variant="ghost"
                                                                size="sm"
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-2" />
                                                                Hapus
                                                            </Button>
                                                        }
                                                    />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                )}

                {/* PAGINATION CONTROLS */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border/60 bg-muted/20">
                    <span className="text-xs text-muted-foreground">
                        Total{" "}
                        <span className="font-semibold text-foreground tabular-nums">
                            {pagination.totalItems}
                        </span>{" "}
                        data
                    </span>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => setPage((p) => p - 1)}
                            disabled={page <= 1 || isLoading}
                            aria-label="Halaman sebelumnya"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-xs font-medium text-muted-foreground px-2 tabular-nums">
                            page {pagination.page} / {pagination.totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={
                                page >= pagination.totalPages || isLoading
                            }
                            aria-label="Halaman berikutnya"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
