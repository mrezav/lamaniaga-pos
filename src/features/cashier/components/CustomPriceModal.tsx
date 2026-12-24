"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useState } from "react";
import { useCartStore } from "../store/useCartStore";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowBigDown, ArrowBigUp } from "lucide-react";

interface CustomPriceModalProps {
    id: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    originalPrice: number;
    currentPrice?: number;
}

export function CustomPriceModal({
    id,
    isOpen,
    onOpenChange,
    originalPrice,
    currentPrice,
}: CustomPriceModalProps) {
    const initialPrice = currentPrice ?? originalPrice;
    const [rawPrice, setRawPrice] = useState<string>(String(initialPrice));
    const { setCustomPrice } = useCartStore();

    const parsedPrice = Number(rawPrice);
    const isInvalid =
        rawPrice.trim() === "" || Number.isNaN(parsedPrice) || parsedPrice <= 0;
    const displayNewPrice = Number.isNaN(parsedPrice) ? 0 : parsedPrice;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isInvalid) return;
        setCustomPrice(id, parsedPrice);
        onOpenChange(false);
    };

    const handleReset = () => {
        setRawPrice(String(originalPrice));
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Lakukan Penyesuaian Harga</DialogTitle>
                    <DialogDescription>
                        Perubahan harga hanya pada transaksi ini!
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="new-price-input">Harga Baru</Label>
                        <Input
                            id="new-price-input"
                            type="number"
                            inputMode="decimal"
                            min={1}
                            step="any"
                            placeholder={`Contoh: ${originalPrice}`}
                            value={rawPrice}
                            onChange={(e) => setRawPrice(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {isInvalid && (
                        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>Harga harus lebih dari 0</span>
                        </div>
                    )}

                    {/* RINGKASAN LIVE SIMULASI */}
                    <div className="grid grid-cols-3 rounded-lg border bg-muted/40 p-3 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                            <span className="text-xs">Harga Asli</span>
                            <span className="tabular-nums font-medium">
                                Rp {originalPrice.toLocaleString("id-ID")}
                            </span>
                        </div>
                        <div className="flex items-center justify-center">
                            {!isInvalid && originalPrice < displayNewPrice && (
                                <ArrowBigUp className="h-5 w-5 text-amber-500" />
                            )}
                            {!isInvalid && originalPrice > displayNewPrice && (
                                <ArrowBigDown className="h-5 w-5 text-teal-600" />
                            )}
                        </div>
                        <div className="flex flex-col items-center justify-center text-teal-600 font-medium">
                            <span className="text-xs">Harga Baru</span>
                            <span className="tabular-nums">
                                Rp {displayNewPrice.toLocaleString("id-ID")}
                            </span>
                        </div>
                    </div>

                    <DialogFooter className="flex-row justify-between sm:justify-between gap-2">
                        {originalPrice !== displayNewPrice ? (
                            <Button
                                type="button"
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={handleReset}
                            >
                                Reset
                            </Button>
                        ) : (
                            <div />
                        )}
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={isInvalid}>
                                Terapkan
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
