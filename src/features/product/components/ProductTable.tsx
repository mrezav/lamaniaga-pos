"use client";

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Edit2, Trash2 } from "lucide-react";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { ProductListItem } from "../types";
import EmptySection from "@/components/shared/EmptySection";
import { formatDate, formatters } from "@/utils/date";
import { formatCurrency } from "@/utils/currency";
import { StoreSettings } from "@/features/store/types/store-settings";
import { DEFAULT_CURRENCY } from "@/types";
interface ProductTableProps {
    items: ProductListItem[];
    numberList: (index: number) => number;
    handleEdit: (id: string) => void;
    handleDelete: (id: string) => void;
    isDeleting: boolean;
    settings: StoreSettings | null;
}
export default function ProductTable({
    items,
    numberList,
    handleEdit,
    handleDelete,
    isDeleting,
    settings,
}: ProductTableProps) {
    if (items.length < 1) {
        return <EmptySection></EmptySection>;
    }
    const currencyCode = settings?.currencyCode ?? DEFAULT_CURRENCY;
    return (
        <div className="rounded-md bg-card min-h-10 flex flex-col justify-between">
            <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="font-bold bg-sky-400 dark:bg-sky-500">
                        <TableRow>
                            <TableHead className="w-12 text-center">
                                #
                            </TableHead>
                            <TableHead>Nama</TableHead>
                            <TableHead>Merk</TableHead>
                            <TableHead>Kategori</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Dibuat</TableHead>
                            <TableHead>Harga</TableHead>
                            <TableHead className="w-64 text-center">
                                Aksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((product, index) => (
                            <TableRow key={product.id}>
                                <TableCell className="text-center">
                                    {numberList(index)}
                                </TableCell>
                                <TableCell className="font-medium">
                                    {product.name}
                                </TableCell>
                                <TableCell>{product.merk}</TableCell>
                                <TableCell>{product.categoryName}</TableCell>
                                <TableCell>
                                    {product.isActive ? "Aktif" : "Nonaktif"}
                                </TableCell>
                                <TableCell>
                                    {formatDate(
                                        product.createdAt,
                                        formatters.date,
                                    )}
                                </TableCell>
                                <TableCell className="text-md font-bold text-emerald-500">
                                    {(() => {
                                        // 1. Ambil semua harga dari varian ke dalam satu array
                                        const prices = product.variants.map(
                                            (v) => Number(v.price),
                                        );

                                        // 2. Proteksi jika produk ternyata tidak memiliki varian agar tidak error
                                        if (prices.length === 0) return "Rp 0";

                                        const minPrice = Math.min(...prices);
                                        const maxPrice = Math.max(...prices);

                                        // 4. Jika harga min dan max sama, tampilkan satu harga saja. Jika beda, tampilkan range.
                                        return minPrice === maxPrice
                                            ? formatCurrency(
                                                  minPrice,
                                                  currencyCode,
                                              )
                                            : `${formatCurrency(minPrice, currencyCode)} ~ ${formatCurrency(maxPrice, currencyCode)}`;
                                    })()}
                                </TableCell>
                                <TableCell className="text-center">
                                    <Button
                                        className="rounded-lg bg-amber-400 hover:bg-amber-500 hover:cursor-pointer text-white"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleEdit(product.id)}
                                    >
                                        <Edit2 className="h-4 w-4 mr-2" />
                                        Ubah
                                    </Button>
                                    <DeleteConfirmDialog
                                        isDeleting={isDeleting}
                                        onConfirm={() =>
                                            handleDelete(product.id)
                                        }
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
                                        title="Apakah anda yakin menghapus produk ini?"
                                        description="Semua varian produk akan ikut terhapus"
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
