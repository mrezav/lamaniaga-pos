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
            <div className="border rounded-md bg-card min-h-[200px] flex flex-col justify-between">
                {isLoading ? (
                    <div className="flex flex-1 items-center justify-center p-8">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                ) : (
                    <Table>
                        <TableHeader className="bg-sky-400 dark:bg-sky-500">
                            <TableRow>
                                <TableHead className=" w-12 text-center">
                                    #
                                </TableHead>
                                <TableHead>Nama Pelanggan</TableHead>
                                <TableHead>No. Telepon</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Alamat</TableHead>
                                <TableHead>Catatan</TableHead>
                                <TableHead className="w-64 text-center">
                                    Aksi
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="text-center py-8 text-muted-foreground"
                                    >
                                        Tidak ada pelanggan ditemukan.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                items.map((customer, index) => (
                                    <TableRow key={customer.id}>
                                        <TableCell className="text-center">
                                            {numberList(index)}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {customer.name}
                                        </TableCell>
                                        <TableCell>
                                            {customer.phone || "-"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {customer.email || "-"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground max-w-[200px] truncate">
                                            {customer.address || "-"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground max-w-[180px] truncate">
                                            {customer.notes || "-"}
                                        </TableCell>
                                        <TableCell className="text-center space-x-2">
                                            <Button
                                                onClick={() =>
                                                    handleEdit(customer.id)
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
                                                    handleDelete(customer.id)
                                                }
                                                isDeleting={isDeletingCustomer}
                                                title="Apakah anda yakin menghapus pelanggan?"
                                                description="Data pelanggan ini akan dihapus secara permanen."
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
                            page {pagination.page} / {pagination.totalPages}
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
