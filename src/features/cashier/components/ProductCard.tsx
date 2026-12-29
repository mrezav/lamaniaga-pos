"use client";

import { Button } from "@/components/ui/button";
import { Plus, ChevronDown } from "lucide-react";
import { useCartStore } from "@/features/cashier/store/useCartStore";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProductCardItem, ProductVariantItem } from "@/features/product/types";
import { formatCurrency, formatIDR } from "@/utils";
import { Card } from "@/components/ui/card";

interface ProductCardProps {
    product: ProductCardItem;
    currencyCode: string;
}

export function ProductCard({ product, currencyCode }: ProductCardProps) {
    const addToCart = useCartStore((state) => state.addToCart);

    // Ambil varian termurah untuk ditampilkan sebagai harga "Mulai dari"
    const prices = product.variants.map((v) => Number(v.price));
    const minPrice = Math.min(...prices);
    const hasMultipleVariants = product.variants.length > 1;

    const handleAddVariantToCart = (variant: ProductVariantItem) => {
        const attributeParts = [
            product.merk,
            variant.attributes?.size,
            variant.attributes?.color,
        ].filter(Boolean);
        const itemName = `${product.name} (${attributeParts.join(" ")})`;
        // Masukkan ke Zustand dengan menggabungkan nama produk + SKU sebagai penanda di Cart
        addToCart({
            id: variant.id, // ID Unik di Cart menggunakan ID Variant, bukan ID Produk parent
            productId: product.id,
            name: itemName,
            sku: variant.sku,
            price: Number(variant.price),
            stock: variant.stock,
            isCustomPrice: false,
            originalPrice: Number(variant.price),
        });
    };

    return (
        <Card className="group p-2 flex flex-col justify-between gap-0 hover:border-primary/40 hover:shadow-md transition-all">
            <div>
                {/* Tambahkan relative & overflow-hidden di sini */}
                <div className="relative aspect-square w-full rounded-lg bg-muted mb-2 flex flex-col items-center justify-center text-muted-foreground p-0.5 text-center overflow-hidden">
                    {product.imageUrl && (
                        <span className="absolute top-1.5 left-1 z-10 max-w-[50%] truncate px-1.5 py-0.5 rounded-md text-[10px] font-semibold shadow-sm backdrop-blur-sm border bg-background/90 text-slate-600 dark:text-slate-100 border-border/50">
                            {product.merk}
                        </span>
                    )}
                    {/* Badge stok hanya muncul jika 1 variant */}
                    {!hasMultipleVariants && product.variants[0] && (
                        <span
                            className={`absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-md text-[10px] font-semibold shadow-sm backdrop-blur-sm border ${
                                product.variants[0].stock > 10
                                    ? "bg-background/90 text-emerald-600 dark:text-emerald-400 border-border/50"
                                    : "bg-background/90 text-amber-600 dark:text-amber-400 border-amber-500/30"
                            }`}
                        >
                            {product.variants[0].stock}{" "}
                            {product.variants[0].unit}
                        </span>
                    )}
                    {hasMultipleVariants && (
                        <span className="absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-md text-[10px] font-semibold shadow-sm backdrop-blur-sm border bg-background/90 text-emerald-400">
                            {product.variants.length} Varian
                        </span>
                    )}

                    {product.imageUrl ? (
                        <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <>
                            <span className="text-[10px] uppercase font-bold text-muted-foreground/60">
                                {product.merk}
                            </span>
                            <span className="text-xs font-medium mt-1 truncate w-full">
                                {product.categoryName}
                            </span>
                        </>
                    )}
                </div>

                <h4 className="font-semibold text-sm mx-2 line-clamp-2 leading-tight">
                    {product.name}{" "}
                    {/* <span className="text-xs text-muted-foreground">
                        ({product.merk})
                    </span> */}
                </h4>
            </div>

            <div className="my-3 mx-2 flex items-center justify-between gap-1">
                <div className="flex flex-col">
                    <span className="text-[10px] text-muted-foreground leading-none">
                        {hasMultipleVariants ? "Mulai dari" : "Harga"}
                    </span>
                    <span className="text-base font-semibold text-foreground tabular-nums">
                        {formatCurrency(minPrice, currencyCode)}
                    </span>
                </div>

                {/* LOGIKA TOMBOL DINAMIS */}
                {hasMultipleVariants ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-8 gap-1 rounded-lg text-xs border-primary/20 bg-primary/5 text-primary hover:bg-primary hover:text-white"
                            >
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-56 rounded-xl"
                        >
                            {product.variants.map((variant) => (
                                <DropdownMenuItem
                                    key={variant.id}
                                    disabled={variant.stock === 0}
                                    className="flex justify-between items-center text-xs py-2 cursor-pointer"
                                    onClick={() =>
                                        handleAddVariantToCart(variant)
                                    }
                                >
                                    <div className="flex flex-col">
                                        <span className="font-semibold">
                                            {[
                                                variant.attributes?.size,
                                                variant.attributes?.color,
                                            ]
                                                .filter(Boolean)
                                                .join(" - ")}
                                        </span>

                                        <span className="text-[10px]">
                                            Stok:{" "}
                                            <strong
                                                className={
                                                    variant.stock > 10
                                                        ? "text-emerald-600 dark:text-emerald-500"
                                                        : "text-amber-600"
                                                }
                                            >
                                                {variant.stock} {variant.unit}
                                            </strong>
                                        </span>
                                    </div>
                                    <span className="font-bold text-primary">
                                        {formatCurrency(
                                            Number(variant.price),
                                            currencyCode,
                                        )}
                                    </span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0 rounded-full bg-primary/5 hover:bg-primary text-primary hover:text-white border-primary/20"
                        disabled={product.variants[0]?.stock === 0}
                        onClick={() =>
                            handleAddVariantToCart(product.variants[0])
                        }
                    >
                        <Plus className="h-4 w-4" />
                    </Button>
                )}
            </div>
        </Card>
    );
}
