// src/features/store/components/store-pos-rules-tab.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    AlertTriangle,
    RotateCcw,
    Save,
    ShieldCheck,
    ShoppingCart,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import {
    posRulesSettingsSchema,
    type PosRulesSettingsValues,
} from "../schemas/store-settings";
import type { StoreSettingsViewModel } from "../types/store-settings";

interface StorePosRulesTabProps {
    data: StoreSettingsViewModel;
    onSaveSection: (
        section: "pos_rules",
        payload: PosRulesSettingsValues,
    ) => Promise<void>;
}

export function StorePosRulesTab({
    data,
    onSaveSection,
}: StorePosRulesTabProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [testDiscount, setTestDiscount] = useState(15);

    const form = useForm<PosRulesSettingsValues>({
        resolver: zodResolver(posRulesSettingsSchema),
        defaultValues: {
            allowNegativeStock: data.allowNegativeStock,
            allowManualDiscount: data.allowManualDiscount,
            maxDiscountPercent: data.maxDiscountPercent,
            allowCustomPrice: data.allowCustomPrice,
            requireCustomerForOrder: data.requireCustomerForOrder,
            allowVoidOrRefundByCashier: data.allowVoidOrRefundByCashier,
        },
    });

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors, isDirty },
    } = form;

    const w = watch();
    const maxDisc = Number(w.maxDiscountPercent) || 0;
    const discountAllowed =
        w.allowManualDiscount && testDiscount >= 0 && testDiscount <= maxDisc;

    const onSubmit = async (values: PosRulesSettingsValues) => {
        setIsSaving(true);
        try {
            await onSaveSection("pos_rules", values);
            reset(values);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Kolom Kiri (2/3): Daftar Aturan Kasir & Keranjang */}
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <ShoppingCart className="h-5 w-5 text-primary" />
                                    <CardTitle className="text-lg">
                                        Aturan Keranjang & Checkout
                                    </CardTitle>
                                </div>
                                {isDirty && (
                                    <Badge variant="secondary">
                                        Perubahan belum disimpan
                                    </Badge>
                                )}
                            </div>
                            <CardDescription>
                                Kontrol perilaku kasir saat memproses pesanan
                                dan mengelola stok di keranjang.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <Label
                                        htmlFor="allowNegativeStock"
                                        className="text-sm font-medium"
                                    >
                                        Izinkan Stok Minus (Negative Stock)
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Kasir tetap bisa checkout walau stok
                                        tercatat habis atau kurang.
                                    </p>
                                </div>
                                <Switch
                                    id="allowNegativeStock"
                                    checked={w.allowNegativeStock}
                                    onCheckedChange={(v) =>
                                        setValue("allowNegativeStock", v, {
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <Label
                                        htmlFor="allowManualDiscount"
                                        className="text-sm font-medium"
                                    >
                                        Izinkan Diskon Manual di Kasir
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Aktifkan input potongan harga manual
                                        pada item atau transaksi.
                                    </p>
                                </div>
                                <Switch
                                    id="allowManualDiscount"
                                    checked={w.allowManualDiscount}
                                    onCheckedChange={(v) =>
                                        setValue("allowManualDiscount", v, {
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            </div>

                            <div className="space-y-2 rounded-xl border bg-muted/30 p-4">
                                <Label htmlFor="maxDiscountPercent">
                                    Batas Maksimal Diskon Manual (%)
                                </Label>
                                <Input
                                    id="maxDiscountPercent"
                                    type="number"
                                    step="0.5"
                                    disabled={!w.allowManualDiscount}
                                    {...register("maxDiscountPercent")}
                                />
                                {errors.maxDiscountPercent && (
                                    <p className="text-xs text-destructive">
                                        {errors.maxDiscountPercent.message}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <Label
                                        htmlFor="allowCustomPrice"
                                        className="text-sm font-medium"
                                    >
                                        Izinkan Ubah Harga Satuan Manual
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Kasir dapat mengubah harga produk secara
                                        langsung saat transaksi.
                                    </p>
                                </div>
                                <Switch
                                    id="allowCustomPrice"
                                    checked={w.allowCustomPrice}
                                    onCheckedChange={(v) =>
                                        setValue("allowCustomPrice", v, {
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <Label
                                        htmlFor="requireCustomerForOrder"
                                        className="text-sm font-medium"
                                    >
                                        Wajibkan Data Pelanggan Sebelum Checkout
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Pesanan tidak bisa diselesaikan tanpa
                                        memilih/mengisi pelanggan.
                                    </p>
                                </div>
                                <Switch
                                    id="requireCustomerForOrder"
                                    checked={w.requireCustomerForOrder}
                                    onCheckedChange={(v) =>
                                        setValue("requireCustomerForOrder", v, {
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-primary" />
                                <CardTitle className="text-lg">
                                    Otorisasi & Void / Refund
                                </CardTitle>
                            </div>
                            <CardDescription>
                                Batasan aksi pasca-transaksi untuk menjaga
                                akuntabilitas kasir.
                            </CardDescription>
                        </CardHeader>

                        <CardContent>
                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <Label
                                        htmlFor="allowVoidOrRefundByCashier"
                                        className="text-sm font-medium"
                                    >
                                        Izinkan Kasir Melakukan Void / Refund
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Jika nonaktif, pembatalan/retur
                                        transaksi memerlukan peran lebih tinggi.
                                    </p>
                                </div>
                                <Switch
                                    id="allowVoidOrRefundByCashier"
                                    checked={w.allowVoidOrRefundByCashier}
                                    onCheckedChange={(v) =>
                                        setValue(
                                            "allowVoidOrRefundByCashier",
                                            v,
                                            { shouldDirty: true },
                                        )
                                    }
                                />
                            </div>
                        </CardContent>

                        <CardFooter className="flex justify-end gap-2 border-t pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!isDirty || isSaving}
                                onClick={() => reset()}
                            >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Reset
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                <Save className="mr-2 h-4 w-4" />
                                {isSaving
                                    ? "Menyimpan..."
                                    : "Simpan Aturan Kasir"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>

                {/* Kolom Kanan (1/3): Tester Aturan Diskon */}
                <div>
                    <Card className="sticky top-6">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Simulasi Batas Diskon
                            </CardTitle>
                            <CardDescription>
                                Uji apakah diskon tertentu lolos dengan aturan
                                saat ini.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="testDiscount">
                                    Contoh Diskon Kasir (%)
                                </Label>
                                <Input
                                    id="testDiscount"
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={testDiscount}
                                    onChange={(e) =>
                                        setTestDiscount(
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                />
                            </div>

                            <div
                                className={`rounded-lg border p-3 text-xs ${
                                    discountAllowed
                                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                        : "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                                }`}
                            >
                                <div className="flex items-start gap-2">
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <div>
                                        <p className="font-semibold">
                                            {discountAllowed
                                                ? `Diizinkan (batas maks ${maxDisc}%)`
                                                : "Ditolak oleh aturan kasir"}
                                        </p>
                                        <p className="mt-0.5 opacity-90">
                                            {!w.allowManualDiscount
                                                ? "Diskon manual sedang dinonaktifkan."
                                                : `Diskon ${testDiscount}% melebihi batas maksimal ${maxDisc}%.`}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    );
}
