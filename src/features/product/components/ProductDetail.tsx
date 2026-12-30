"use client";

import {
    ArrowLeft,
    Edit3,
    Trash2,
    Layers,
    CheckCircle,
    XCircle,
    ExternalLink,
    Image,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { useProduct } from "../hooks/use-product";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { useProductMutations } from "../hooks/use-product-mutations";
import { formatDate, formatIDR, formatters, getErrorMessage } from "@/utils";
import { toast } from "sonner";

interface Props {
    productId: string;
    storeSlug: string;
}

export default function ProductDetail({ productId, storeSlug }: Props) {
    const { data: product, isLoading } = useProduct(productId, storeSlug);
    const { deleteProduct, isDeleting } = useProductMutations(storeSlug);
    async function handleDelete(id: string) {
        try {
            await deleteProduct(id);
            toast.error("Berhasil menghapus data!");
        } catch (err) {
            console.log("Error delete : ", getErrorMessage(err));
            toast.error("Gagal menghapus data!");
        }
    }
    if (isLoading || !product) {
        return (
            <Card className="w-full">
                <CardHeader>
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="aspect-video w-full" />
                </CardContent>
            </Card>
        );
    }
    return (
        <main>
            <div className="p-6 max-w-7xl mx-auto space-y-6 bg-background min-h-screen text-foreground">
                {/* Header Top Bar Panel Admin */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Button
                                asChild
                                variant="link"
                                className="p-0 h-auto text-muted-foreground hover:text-foreground flex items-center gap-1"
                            >
                                <Link href={`/stores/${storeSlug}/products`}>
                                    <ArrowLeft className="w-3.5 h-3.5" /> Daftar
                                    Produk
                                </Link>
                            </Button>
                            <span>/</span>
                            <span className="text-foreground font-medium">
                                Detail Ringkas
                            </span>
                        </div>
                    </div>

                    {/* Tombol Aksi Utama Admin */}
                    <div className="flex items-center gap-2">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1.5 border-border bg-card text-foreground hover:bg-muted dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-muted"
                        >
                            <Link
                                href={`/stores/${storeSlug}/products/${product.id}/edit`}
                            >
                                <Edit3 className="w-4 h-4" /> Edit Produk
                            </Link>
                        </Button>

                        <DeleteConfirmDialog
                            isDeleting={isDeleting}
                            onConfirm={() => handleDelete(product.id)}
                            triggerButton={
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-border bg-card dark:bg-card dark:border-border dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950/40"
                                >
                                    <Trash2 className="w-4 h-4" /> Hapus
                                </Button>
                            }
                            title="Apakah anda yakin menghapus produk ini?"
                            description="Semua varian produk akan ikut terhapus"
                        />
                    </div>
                </div>

                {/* Grid Utama Informasi */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Kolom Kiri & Tengah: Data Teknis & Varian */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Card 1: Informasi Dasar & System ID */}
                        <Card className="shadow-sm border-border bg-card">
                            <CardHeader className="bg-muted/40 px-6 border-b border-border/60">
                                <CardTitle className="text-base text-foreground">
                                    <div className="grid grid-cols-2 items-center">
                                        <div className="font-semibold">
                                            Informasi Dasar Produk
                                        </div>
                                        <div>
                                            <Badge
                                                variant={
                                                    product.isActive
                                                        ? "outline"
                                                        : "destructive"
                                                }
                                                className={
                                                    product.isActive
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60"
                                                        : ""
                                                }
                                            >
                                                {product.isActive ? (
                                                    <span className="flex items-center gap-1">
                                                        <CheckCircle className="w-3 h-3" />{" "}
                                                        Aktif
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1">
                                                        <XCircle className="w-3 h-3" />{" "}
                                                        Nonaktif
                                                    </span>
                                                )}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardTitle>
                                <CardDescription>
                                    <div className="italic text-sm text-muted-foreground">
                                        Dibuat :{" "}
                                        {formatDate(
                                            product.createdAt,
                                            formatters.dateFull,
                                        )}
                                    </div>
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                {/* Baris 1: Nama & Merk */}
                                <div className="space-y-1">
                                    <span className="text-xs font-medium text-muted-foreground block uppercase tracking-wider">
                                        Nama Produk
                                    </span>
                                    <p className="font-semibold text-base text-foreground">
                                        {product.name}
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <span className="text-xs font-medium text-muted-foreground block uppercase tracking-wider">
                                        Merk / Manufaktur
                                    </span>
                                    <p className="font-semibold text-base text-foreground">
                                        {product.merk}
                                    </p>
                                </div>

                                <div className="space-y-1 pt-2">
                                    <span className="text-xs font-medium text-muted-foreground block uppercase tracking-wider">
                                        Kategori
                                    </span>
                                    <p className="font-semibold text-base text-foreground">
                                        {product.category?.name}
                                    </p>
                                </div>

                                {/* Status Konfigurasi Varian */}
                                <div className="space-y-1 pt-2">
                                    <span className="text-xs font-medium text-muted-foreground block uppercase tracking-wider">
                                        Tipe Produk
                                    </span>
                                    <p className="text-foreground flex items-center gap-1.5 font-medium">
                                        <Layers className="w-4 h-4 text-muted-foreground" />
                                        {product.variants &&
                                        product.variants.length > 1 ? (
                                            <span className="text-blue-600 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800/60 px-2 py-0.5 rounded text-xs font-semibold">
                                                Multi-Varian (
                                                {product.variants.length}{" "}
                                                Ukuran)
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded text-xs font-semibold border border-border">
                                                Produk Tunggal
                                            </span>
                                        )}
                                    </p>
                                </div>

                                {/* Deskripsi */}
                                <div className="md:col-span-2 pt-2">
                                    <Separator className="my-2 bg-border" />
                                    <span className="text-xs font-medium text-muted-foreground block uppercase tracking-wider mb-2">
                                        Deskripsi Produk
                                    </span>
                                    {product.description ? (
                                        <p className="text-foreground/90 text-sm bg-muted/40 p-3 rounded border border-border">
                                            {product.description}
                                        </p>
                                    ) : (
                                        <p className="text-xs italic text-muted-foreground bg-muted/30 p-3 rounded border border-dashed border-border">
                                            Belum ada deskripsi retail yang
                                            ditambahkan untuk produk ini.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Card 2: Tabel Manajemen Inventaris & Harga (Variants) */}
                        <Card className="shadow-sm border-border bg-card overflow-hidden">
                            <CardHeader className="bg-muted/40 border-b border-border/60 flex flex-row items-center justify-between space-y-0">
                                <div>
                                    <CardTitle className="text-base font-semibold text-foreground">
                                        Stok & Varian Produk
                                    </CardTitle>
                                    <CardDescription>
                                        Manajemen SKU, ukuran/tipe, dan
                                        kalkulasi harga inventaris.
                                    </CardDescription>
                                </div>
                                <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60 font-mono text-xs">
                                    {product.variants.length} Item Tersedia
                                </Badge>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader className="bg-muted/60">
                                        <TableRow className="border-border hover:bg-transparent">
                                            <TableHead className="font-semibold text-xs text-muted-foreground pl-6">
                                                SKU Varian
                                            </TableHead>
                                            <TableHead className="font-semibold text-xs text-muted-foreground">
                                                Ukuran
                                            </TableHead>
                                            <TableHead className="font-semibold text-xs text-muted-foreground">
                                                Warna
                                            </TableHead>
                                            <TableHead className="font-semibold text-xs text-muted-foreground">
                                                Stok
                                            </TableHead>
                                            <TableHead className="font-semibold text-xs text-muted-foreground text-right pr-6">
                                                Harga (IDR)
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {product.variants.map((v) => (
                                            <TableRow
                                                key={v.id}
                                                className="border-border hover:bg-muted/40 transition-colors"
                                            >
                                                <TableCell className="font-mono text-xs font-medium text-muted-foreground pl-6">
                                                    {v.sku}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-semibold text-sm text-foreground">
                                                        {v.attributes.size ||
                                                            "Default Size"}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {v.attributes.size && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {v.attributes.color}
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="font-medium text-foreground">
                                                    <span
                                                        className={`inline-block font-semibold rounded-md text-xs px-2 py-1 ${
                                                            parseFloat(
                                                                v.stock,
                                                            ) <= 10
                                                                ? "bg-amber-50 text-amber-700 border border-amber-200/60 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60 font-medium"
                                                                : "bg-muted text-foreground border border-border"
                                                        }`}
                                                    >
                                                        {Math.floor(
                                                            parseFloat(v.stock),
                                                        )}{" "}
                                                        {v.unit}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right pr-6 text-foreground font-medium">
                                                    {formatIDR(Number(v.price))}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom Kanan: Media/Asset & Log */}
                    <div className="space-y-6">
                        {/* Card 3: Validasi Aset Gambar */}
                        <Card className="shadow-sm border-border bg-card">
                            <CardHeader className="bg-muted/40 border-b border-border/60">
                                <CardTitle className="text-base font-semibold text-foreground">
                                    Media & Gambar Produk
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 space-y-3">
                                <div className="border border-border bg-muted/40 rounded-lg aspect-square relative overflow-hidden flex items-center justify-center group">
                                    {product.imageUrl ? (
                                        <img
                                            src={product.imageUrl ?? undefined}
                                            alt={product.name}
                                            className="max-w-full max-h-full object-contain"
                                            onError={(e) => {
                                                e.currentTarget.style.display =
                                                    "none";
                                                if (
                                                    e.currentTarget
                                                        .parentElement
                                                ) {
                                                    e.currentTarget.parentElement.innerHTML = `
                        <div class="text-center p-4">
                          <p class="text-xs font-mono text-muted-foreground break-all mb-2">${product.imageUrl}</p>
                          <span class="text-xs text-amber-600 dark:text-amber-300 font-medium bg-amber-50 dark:bg-amber-950/50 px-2 py-1 rounded border border-amber-200 dark:border-amber-800/60 inline-block">Local Asset URL</span>
                        </div>
                      `;
                                                }
                                            }}
                                        />
                                    ) : (
                                        <Image className="h-full w-full object-cover cursor-pointer scale-100 object-center transition-transform duration-500 group-hover:scale-102 text-muted-foreground">
                                            {" "}
                                        </Image>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs font-medium text-muted-foreground">
                                        Storage Object URL
                                    </span>
                                    <a
                                        href={product.imageUrl ?? undefined}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 break-all font-mono"
                                    >
                                        Buka Link Storage{" "}
                                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                    </a>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </main>
    );
}
