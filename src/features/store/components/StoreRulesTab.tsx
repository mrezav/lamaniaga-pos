// src/features/store/components/StoreRuleTab.tsx
"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    AlertTriangle,
    CheckCircle2,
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

import { useStoreSettingsMutations } from "../hooks/use-store-settings-mutation";
import type { StoreAndSettings } from "../types/store-settings";
import {
    StoreRulesTabInput,
    storeRulesTabSchema,
} from "../schemas/store-settings";

interface StoreRuleTabProps {
    data: StoreAndSettings;
}

function getDefaultValues(
    settings: StoreAndSettings["settings"],
): StoreRulesTabInput {
    return {
        allowNegativeStock: settings.allowNegativeStock,
        lowStockThreshold: settings.lowStockThreshold,
        allowManualDiscount: settings.allowManualDiscount,
        maxDiscountPercent: settings.maxDiscountPercent,
        allowCustomPrice: settings.allowCustomPrice,
        requireCustomerForOrder: settings.requireCustomerForOrder,
        allowVoidOrRefundByCashier: settings.allowVoidOrRefundByCashier,
    };
}

export function StoreRulesTab({ data }: StoreRuleTabProps) {
    const { store, settings } = data;
    const { updateRules, isUpdatingRules: isSaving } =
        useStoreSettingsMutations(store.slug);

    const [testDiscount, setTestDiscount] = useState<number>(10);

    const form = useForm<StoreRulesTabInput>({
        resolver: zodResolver(storeRulesTabSchema),
        defaultValues: getDefaultValues(settings),
    });

    const {
        register,
        handleSubmit,
        setValue,
        setError,
        reset,
        control,
        formState: { errors, isDirty },
    } = form;

    // Sinkronisasi ulang form setelah data terbaru masuk dari invalidasi cache
    useEffect(() => {
        reset(getDefaultValues(settings));
    }, [settings, reset]);

    const w = useWatch({ control });

    // Kalkulasi Simulasi Batas Diskon
    const maxDisc = Math.min(
        100,
        Math.max(0, Number(w.maxDiscountPercent) || 0),
    );
    const discountAllowed =
        Boolean(w.allowManualDiscount) && testDiscount <= maxDisc;

    const onSubmit = async (values: StoreRulesTabInput) => {
        const response = await updateRules(values);

        if (
            !response.success &&
            "validationErrors" in response &&
            response.validationErrors
        ) {
            Object.entries(response.validationErrors).forEach(
                ([field, messages]) => {
                    if (messages?.[0]) {
                        setError(field as keyof StoreRulesTabInput, {
                            message: messages[0],
                        });
                    }
                },
            );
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
                            <div className="space-y-2 rounded-xl border bg-muted/30 p-4">
                                <Label htmlFor="lowStockThreshold">
                                    Batas Minimum Pemberitahuan Stok
                                </Label>
                                <Input
                                    id="lowStockThreshold"
                                    type="number"
                                    step="1"
                                    min={0}
                                    max={1000}
                                    {...register("lowStockThreshold", {
                                        valueAsNumber: true,
                                    })}
                                />
                                {errors.lowStockThreshold ? (
                                    <p className="text-xs text-destructive">
                                        {errors.lowStockThreshold.message}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Peringatan stok menipis akan muncul jika
                                        jumlah stok produk mencapai atau di
                                        bawah batas ini.
                                    </p>
                                )}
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
                                    min={0}
                                    max={100}
                                    disabled={!w.allowManualDiscount}
                                    {...register("maxDiscountPercent", {
                                        valueAsNumber: true,
                                    })}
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
                            <Button
                                type="submit"
                                disabled={!isDirty || isSaving}
                            >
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
                                    {discountAllowed ? (
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                                    ) : (
                                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                    )}
                                    <div>
                                        <p className="font-semibold">
                                            {discountAllowed
                                                ? `Diizinkan (batas maks ${maxDisc}%)`
                                                : "Ditolak oleh aturan kasir"}
                                        </p>
                                        <p className="mt-0.5 opacity-90">
                                            {!w.allowManualDiscount
                                                ? "Diskon manual sedang dinonaktifkan."
                                                : discountAllowed
                                                  ? `Potongan ${testDiscount}% masih dalam batas aman kasir.`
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
