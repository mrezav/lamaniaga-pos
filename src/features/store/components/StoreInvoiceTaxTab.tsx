// src/features/store/components/store-invoice-tax-tab.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Percent, Printer, RotateCcw, Save } from "lucide-react";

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import type { StoreAndSettings } from "../types/store-settings";
import {
    type StoreInvoiceTaxTabInput,
    storeInvoiceTaxTabSchema,
} from "../schemas/store-settings";
// Import langsung dari file spesifik untuk mencegah bundler menarik module server (tls/pg)
import { formatIDR } from "@/utils/currency";

interface StoreInvoiceTaxTabProps {
    data: StoreAndSettings;
}

function mapping(data: StoreAndSettings): StoreInvoiceTaxTabInput {
    return {
        taxEnabled: data.settings.taxEnabled ?? false,
        taxName: data.settings.taxName ?? "PPN",
        taxRate: Number(data.settings.taxRate ?? 0),
        taxInclusive: data.settings.taxInclusive ?? false,
        serviceChargeEnabled: data.settings.serviceChargeEnabled ?? false,
        serviceChargeRate: Number(data.settings.serviceChargeRate ?? 0),
        roundingMode: data.settings.roundingMode ?? "none",
        invoicePrefix: data.settings.invoicePrefix ?? "INV",
        invoiceResetPeriod: data.settings.invoiceResetPeriod ?? "monthly",
        invoicePaddingDigits: Number(data.settings.invoicePaddingDigits ?? 4),
        receiptHeader: data.settings.receiptHeader ?? "",
        receiptFooter: data.settings.receiptFooter ?? "",
        autoPrintReceipt: data.settings.autoPrintReceipt ?? false,
    };
}

function applyRounding(amount: number, mode?: string): number {
    switch (mode) {
        case "nearest_100":
            return Math.round(amount / 100) * 100;
        case "nearest_500":
            return Math.round(amount / 500) * 500;
        case "nearest_1000":
            return Math.round(amount / 1000) * 1000;
        default:
            return Math.round(amount);
    }
}

function formatSampleInvoice(values: Partial<StoreInvoiceTaxTabInput>): string {
    const prefix = (values.invoicePrefix || "INV").trim().toUpperCase();
    const digits = Math.min(
        Math.max(Number(values.invoicePaddingDigits) || 4, 3),
        8,
    );
    const seq = "1".padStart(digits, "0");

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");

    switch (values.invoiceResetPeriod) {
        case "daily":
            return `${prefix}-${yyyy}${mm}${dd}-${seq}`;
        case "monthly":
            return `${prefix}-${yyyy}${mm}-${seq}`;
        case "yearly":
            return `${prefix}-${yyyy}-${seq}`;
        default:
            return `${prefix}-${seq}`;
    }
}

export function StoreInvoiceTaxTab({ data }: StoreInvoiceTaxTabProps) {
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm<StoreInvoiceTaxTabInput>({
        resolver: zodResolver(storeInvoiceTaxTabSchema),
        defaultValues: mapping(data),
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

    // Simulasi perhitungan struk dummy: subtotal barang Rp 100.000
    const baseSubtotal = 100_000;
    const serviceAmount = w.serviceChargeEnabled
        ? (baseSubtotal * (Number(w.serviceChargeRate) || 0)) / 100
        : 0;
    const taxRateNum = Number(w.taxRate) || 0;
    const taxBase = baseSubtotal + serviceAmount;
    const taxAmount = w.taxEnabled
        ? w.taxInclusive
            ? taxBase - taxBase / (1 + taxRateNum / 100)
            : (taxBase * taxRateNum) / 100
        : 0;
    const rawTotal = w.taxInclusive ? taxBase : taxBase + taxAmount;
    const finalTotal = applyRounding(rawTotal, w.roundingMode);
    const roundingDiff = finalTotal - rawTotal;
    const sampleInvoiceNumber = formatSampleInvoice(w);

    const onSubmit = async (values: StoreInvoiceTaxTabInput) => {
        setIsSaving(true);
        try {
            // TODO: Panggil mutation hook / server action update invoice & tax settings
            console.log("Submitting:", values);
            reset(values);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Kolom Kiri (2/3): Form Pajak & Format Invoice */}
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <Percent className="h-5 w-5 text-primary" />
                                    <CardTitle className="text-lg">
                                        Pajak, Biaya Layanan & Pembulatan
                                    </CardTitle>
                                </div>
                                {isDirty && (
                                    <Badge variant="secondary">
                                        Perubahan belum disimpan
                                    </Badge>
                                )}
                            </div>
                            <CardDescription>
                                Atur tarif pajak transaksi, biaya layanan
                                tambahan, dan pembulatan total bayar.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <Label
                                        htmlFor="taxEnabled"
                                        className="text-sm font-medium"
                                    >
                                        Aktifkan Pajak Transaksi
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Terapkan pajak (seperti PPN atau PB1)
                                        pada setiap transaksi penjualan.
                                    </p>
                                </div>
                                <Switch
                                    id="taxEnabled"
                                    checked={w.taxEnabled}
                                    onCheckedChange={(v) =>
                                        setValue("taxEnabled", v, {
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="taxName">Label Pajak</Label>
                                    <Input
                                        id="taxName"
                                        disabled={!w.taxEnabled}
                                        {...register("taxName")}
                                    />
                                    {errors.taxName && (
                                        <p className="text-xs text-destructive">
                                            {errors.taxName.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="taxRate">
                                        Tarif Pajak (%)
                                    </Label>
                                    <Input
                                        id="taxRate"
                                        type="number"
                                        step="0.01"
                                        disabled={!w.taxEnabled}
                                        {...register("taxRate", {
                                            valueAsNumber: true,
                                        })}
                                    />
                                    {errors.taxRate && (
                                        <p className="text-xs text-destructive">
                                            {errors.taxRate.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="roundingMode">
                                        Pembulatan Total
                                    </Label>
                                    <Select
                                        value={w.roundingMode}
                                        onValueChange={(v) =>
                                            setValue(
                                                "roundingMode",
                                                v as StoreInvoiceTaxTabInput["roundingMode"],
                                                { shouldDirty: true },
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="roundingMode"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Tanpa Pembulatan
                                            </SelectItem>
                                            <SelectItem value="nearest_100">
                                                Terdekat Rp 100
                                            </SelectItem>
                                            <SelectItem value="nearest_500">
                                                Terdekat Rp 500
                                            </SelectItem>
                                            <SelectItem value="nearest_1000">
                                                Terdekat Rp 1.000
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                                <div>
                                    <Label
                                        htmlFor="taxInclusive"
                                        className="text-sm font-medium"
                                    >
                                        Harga Sudah Termasuk Pajak (Tax
                                        Inclusive)
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Jika aktif, pajak dihitung dari harga
                                        katalog yang sudah ada.
                                    </p>
                                </div>
                                <Switch
                                    id="taxInclusive"
                                    disabled={!w.taxEnabled}
                                    checked={w.taxInclusive}
                                    onCheckedChange={(v) =>
                                        setValue("taxInclusive", v, {
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            </div>

                            <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                                <div className="flex items-center justify-between rounded-xl border p-4">
                                    <div>
                                        <Label
                                            htmlFor="serviceChargeEnabled"
                                            className="text-sm font-medium"
                                        >
                                            Service Charge
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Biaya layanan tambahan (%)
                                        </p>
                                    </div>
                                    <Switch
                                        id="serviceChargeEnabled"
                                        checked={w.serviceChargeEnabled}
                                        onCheckedChange={(v) =>
                                            setValue(
                                                "serviceChargeEnabled",
                                                v,
                                                { shouldDirty: true },
                                            )
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="serviceChargeRate">
                                        Tarif Service Charge (%)
                                    </Label>
                                    <Input
                                        id="serviceChargeRate"
                                        type="number"
                                        step="0.01"
                                        disabled={!w.serviceChargeEnabled}
                                        {...register("serviceChargeRate", {
                                            valueAsNumber: true,
                                        })}
                                    />
                                    {errors.serviceChargeRate && (
                                        <p className="text-xs text-destructive">
                                            {errors.serviceChargeRate.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                <CardTitle className="text-lg">
                                    Format Nomor Invoice & Struk
                                </CardTitle>
                            </div>
                            <CardDescription>
                                Atur pola nomor transaksi, periode reset nomor
                                urut, dan teks struk.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="invoicePrefix">
                                        Prefix Invoice
                                    </Label>
                                    <Input
                                        id="invoicePrefix"
                                        {...register("invoicePrefix")}
                                    />
                                    {errors.invoicePrefix && (
                                        <p className="text-xs text-destructive">
                                            {errors.invoicePrefix.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="invoiceResetPeriod">
                                        Periode Reset Urutan
                                    </Label>
                                    <Select
                                        value={w.invoiceResetPeriod}
                                        onValueChange={(v) =>
                                            setValue(
                                                "invoiceResetPeriod",
                                                v as StoreInvoiceTaxTabInput["invoiceResetPeriod"],
                                                { shouldDirty: true },
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="invoiceResetPeriod"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="daily">
                                                Harian
                                            </SelectItem>
                                            <SelectItem value="monthly">
                                                Bulanan
                                            </SelectItem>
                                            <SelectItem value="yearly">
                                                Tahunan
                                            </SelectItem>
                                            <SelectItem value="never">
                                                Tidak Pernah Reset
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="invoicePaddingDigits">
                                        Jumlah Digit Urut
                                    </Label>
                                    <Input
                                        id="invoicePaddingDigits"
                                        type="number"
                                        min={3}
                                        max={8}
                                        {...register("invoicePaddingDigits", {
                                            valueAsNumber: true,
                                        })}
                                    />
                                    {errors.invoicePaddingDigits && (
                                        <p className="text-xs text-destructive">
                                            {
                                                errors.invoicePaddingDigits
                                                    .message
                                            }
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="receiptHeader">
                                        Header Struk
                                    </Label>
                                    <Textarea
                                        id="receiptHeader"
                                        rows={2}
                                        placeholder="Contoh: NPWP 01.234.567.8-405.000"
                                        {...register("receiptHeader")}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="receiptFooter">
                                        Footer Struk
                                    </Label>
                                    <Textarea
                                        id="receiptFooter"
                                        rows={2}
                                        placeholder="Contoh: Terima kasih telah berbelanja!"
                                        {...register("receiptFooter")}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                                <div className="flex items-center gap-2.5">
                                    <Printer className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <Label
                                            htmlFor="autoPrintReceipt"
                                            className="text-sm font-medium"
                                        >
                                            Auto Print Struk Setelah Bayar
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Buka dialog cetak struk otomatis
                                            saat transaksi selesai.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="autoPrintReceipt"
                                    checked={w.autoPrintReceipt}
                                    onCheckedChange={(v) =>
                                        setValue("autoPrintReceipt", v, {
                                            shouldDirty: true,
                                        })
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
                                    : "Simpan Pajak & Invoice"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>

                {/* Kolom Kanan (1/3): Live Receipt & Invoice Preview */}
                <div>
                    <Card className="sticky top-6 border-dashed">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                                Live Preview Struk
                            </CardTitle>
                            <CardDescription>
                                Simulasi tampilan berdasarkan item Rp 100.000.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-lg border bg-card p-4 font-mono text-xs leading-relaxed">
                                <div className="border-b pb-3 text-center">
                                    <p className="text-sm font-bold uppercase">
                                        {data.store.name}
                                    </p>
                                    {w.receiptHeader && (
                                        <p className="mt-1 whitespace-pre-line text-[11px] text-muted-foreground">
                                            {w.receiptHeader}
                                        </p>
                                    )}
                                    <p className="mt-2 font-semibold text-primary">
                                        {sampleInvoiceNumber}
                                    </p>
                                </div>

                                <div className="space-y-1.5 border-b py-3">
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <span>{formatIDR(baseSubtotal)}</span>
                                    </div>
                                    {w.serviceChargeEnabled && (
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>
                                                Service (
                                                {w.serviceChargeRate || 0}%)
                                            </span>
                                            <span>
                                                {formatIDR(serviceAmount)}
                                            </span>
                                        </div>
                                    )}
                                    {w.taxEnabled && (
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>
                                                {w.taxName || "Pajak"} (
                                                {w.taxRate || 0}%
                                                {w.taxInclusive
                                                    ? ", incl."
                                                    : ""}
                                                )
                                            </span>
                                            <span>
                                                {formatIDR(
                                                    Math.round(taxAmount),
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {w.roundingMode !== "none" &&
                                        Math.abs(roundingDiff) >= 1 && (
                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Pembulatan</span>
                                                <span>
                                                    {roundingDiff > 0
                                                        ? `+${formatIDR(Math.round(roundingDiff))}`
                                                        : formatIDR(
                                                              Math.round(
                                                                  roundingDiff,
                                                              ),
                                                          )}
                                                </span>
                                            </div>
                                        )}
                                </div>

                                <div className="flex justify-between pt-3 text-sm font-bold">
                                    <span>TOTAL</span>
                                    <span>{formatIDR(finalTotal)}</span>
                                </div>

                                {w.receiptFooter && (
                                    <p className="mt-4 border-t pt-3 text-center text-[11px] text-muted-foreground">
                                        {w.receiptFooter}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    );
}
