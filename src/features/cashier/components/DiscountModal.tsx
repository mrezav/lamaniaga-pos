"use client";

import { useState } from "react";
import { AlertCircle, Tag } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DiscountModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    subTotal: number;
    maxDiscountPercent: number;
    currentDiscountPercent: number;
    onApplyDiscount: (percent: number) => void;
}

export function DiscountModal({
    isOpen,
    onOpenChange,
    subTotal,
    maxDiscountPercent,
    currentDiscountPercent,
    onApplyDiscount,
}: DiscountModalProps) {
    const [rawValue, setRawValue] = useState<string>(
        currentDiscountPercent > 0 ? String(currentDiscountPercent) : "",
    );

    const handleOpenChange = (open: boolean) => {
        if (open) {
            setRawValue(
                currentDiscountPercent > 0
                    ? String(currentDiscountPercent)
                    : "",
            );
        }
        onOpenChange(open);
    };

    const numericPercent = Number(rawValue) || 0;
    const isInvalid = numericPercent < 0 || numericPercent > maxDiscountPercent;

    const calculatedDiscountAmount = !isInvalid
        ? Math.round((subTotal * numericPercent) / 100)
        : 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isInvalid) return;

        onApplyDiscount(numericPercent);
        onOpenChange(false);
    };

    const handleReset = () => {
        setRawValue("");
        onApplyDiscount(0);
        onOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-teal-600" />
                        Atur Diskon Transaksi
                    </DialogTitle>
                    <DialogDescription>
                        Batas maksimal diskon yang diizinkan toko adalah{" "}
                        <span className="font-semibold text-foreground">
                            {maxDiscountPercent}%
                        </span>
                        .
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="discount-input">
                            Persentase Diskon (%)
                        </Label>
                        <div className="relative">
                            <Input
                                id="discount-input"
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={maxDiscountPercent}
                                step="any"
                                placeholder={`Contoh: 10 (Maks. ${maxDiscountPercent}%)`}
                                className="pr-9"
                                value={rawValue}
                                onChange={(e) => setRawValue(e.target.value)}
                                autoFocus
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                                %
                            </span>
                        </div>

                        {/* QUICK PRESET BUTTONS */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {[5, 10, 15, 20, 25, 50]
                                .filter((pct) => pct <= maxDiscountPercent)
                                .map((pct) => (
                                    <Button
                                        key={pct}
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 text-xs px-2.5"
                                        onClick={() => setRawValue(String(pct))}
                                    >
                                        {pct}%
                                    </Button>
                                ))}
                        </div>
                    </div>

                    {isInvalid && (
                        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>
                                Persentase diskon harus di antara 0% hingga{" "}
                                {maxDiscountPercent}%.
                            </span>
                        </div>
                    )}

                    {/* RINGKASAN LIVE SIMULASI */}
                    <div className="rounded-lg border bg-muted/40 p-3 space-y-1.5 text-xs">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal Keranjang</span>
                            <span className="tabular-nums">
                                Rp {subTotal.toLocaleString("id-ID")}
                            </span>
                        </div>
                        <div className="flex justify-between text-teal-600 font-medium">
                            <span>Potongan Diskon ({numericPercent}%)</span>
                            <span className="tabular-nums">
                                - Rp{" "}
                                {calculatedDiscountAmount.toLocaleString(
                                    "id-ID",
                                )}
                            </span>
                        </div>
                        <div className="flex justify-between border-t pt-1.5 font-bold text-sm text-foreground">
                            <span>Subtotal Setelah Diskon</span>
                            <span className="tabular-nums">
                                Rp{" "}
                                {Math.max(
                                    0,
                                    subTotal - calculatedDiscountAmount,
                                ).toLocaleString("id-ID")}
                            </span>
                        </div>
                    </div>

                    <DialogFooter className="flex-row justify-between sm:justify-between gap-2">
                        {currentDiscountPercent > 0 ? (
                            <Button
                                type="button"
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={handleReset}
                            >
                                Hapus Diskon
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
                                Terapkan Diskon
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
