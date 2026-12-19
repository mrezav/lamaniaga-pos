// src/features/store/components/StoreProfileTab.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Check,
    Clock,
    Coins,
    Copy,
    Globe,
    IdCard,
    IdCardIcon,
    Image as ImageIcon,
    MapPin,
    Phone,
    RotateCcw,
    Save,
    Store,
    StoreIcon,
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
    storeProfileTabSchema,
    type StoreProfileTabInput,
} from "../schemas/store-settings";
import { ImageUploadField } from "./ImageUploadField";
import { CURRENCY_OPTIONS, TIMEZONE_OPTIONS } from "@/types";
import { useStoreSettingsMutation } from "../hooks/use-store-settings-mutation";
import { toast } from "sonner";

interface StoreProfileTabProps {
    storeSlug: string;
    data: StoreAndSettings;
}

// Helper untuk memetakan StoreAndSettings -> defaultValues form Tab 1
function mapToProfileFormValues(data: StoreAndSettings): StoreProfileTabInput {
    return {
        name: data.store.name,
        slug: data.store.slug,
        address: data.store.address,
        phoneNumber: data.store.phoneNumber,
        logoUrl: data.store.logoUrl,
        bannerUrl: data.store.bannerUrl,
        isActive: data.store.isActive,
        timezone: data.settings.timezone,
        currencyCode: data.settings.currencyCode,
    };
}

export function StoreProfileTab({ storeSlug, data }: StoreProfileTabProps) {
    const [copied, setCopied] = useState(false);
    const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const { updateProfile, isUpdatingProfile: isUpdating } =
        useStoreSettingsMutation(storeSlug);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        setError,
        control,
        formState: { errors, isDirty },
    } = useForm<StoreProfileTabInput>({
        resolver: zodResolver(storeProfileTabSchema),
        // Pengganti useEffect: otomatis sinkron jika data dari React Query berubah
        values: mapToProfileFormValues(data),
        resetOptions: {
            keepDirtyValues: false, // Menjaga input yang sedang diedit user agar tidak tertimpa background refetch
        },
    });

    const watched = useWatch({ control });

    const handleCopyCode = async () => {
        if (!data.store.joinCode) return;
        await navigator.clipboard.writeText(data.store.joinCode);
        setCopied(true);

        if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    };

    const onSubmit = async (values: StoreProfileTabInput) => {
        try {
            const response = await updateProfile(values);

            if (response && !response.success && response.validationErrors) {
                Object.entries(response.validationErrors).forEach(
                    ([field, messages]) => {
                        if (messages && messages.length > 0) {
                            setError(field as keyof StoreProfileTabInput, {
                                type: "server",
                                message: messages[0],
                            });
                        }
                    },
                );
                toast.error("Validasi Gagal", {
                    description: "Silahkan periksa kembali input anda",
                });
                return;
            }

            // Reset dirty state dengan nilai terbaru yang berhasil disimpan
            reset(values);
        } catch {
            // Error fatal sudah ditangani secara terpusat oleh onError di useStoreSettingsMutation
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Kolom Kiri (2/3): Identitas, Lokasi, Waktu & Status */}
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <IdCardIcon className="h-5 w-5 text-primary" />
                                    <CardTitle className="text-lg">
                                        Identitas &amp; Kontak Cabang
                                    </CardTitle>
                                </div>
                                {isDirty && (
                                    <Badge variant="secondary">
                                        Perubahan belum disimpan
                                    </Badge>
                                )}
                            </div>
                            <CardDescription>
                                Informasi dasar yang tampil pada header
                                aplikasi, struk, dan daftar cabang.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    <span className="inline-flex items-center gap-1.5">
                                        <StoreIcon className="h-3.5 w-3.5 text-muted-foreground" />
                                        Nama Toko
                                    </span>
                                </Label>
                                <Input id="name" {...register("name")} />
                                {errors.name && (
                                    <p className="text-xs text-destructive">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                        No Telepon
                                    </span>
                                </Label>
                                <Input
                                    id="phoneNumber"
                                    placeholder="0812xxxxxxxx"
                                    {...register("phoneNumber")}
                                />
                                {errors.phoneNumber && (
                                    <p className="text-xs text-destructive">
                                        {errors.phoneNumber.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="currencyCode">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Coins className="h-3.5 w-3.5 text-muted-foreground" />
                                        Mata Uang
                                    </span>
                                </Label>
                                <Select
                                    disabled={true}
                                    value={watched.currencyCode}
                                    onValueChange={(v) =>
                                        setValue("currencyCode", v, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="currencyCode"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CURRENCY_OPTIONS.map((c) => (
                                            <SelectItem
                                                key={c.value}
                                                value={c.value}
                                            >
                                                {c.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.currencyCode ? (
                                    <p className="text-xs text-destructive">
                                        {errors.currencyCode.message}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        Mata uang tidak dapat diubah setelah
                                        toko dibuat.
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="timezone">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                        Zona Waktu Operasional
                                    </span>
                                </Label>
                                <Select
                                    value={watched.timezone}
                                    onValueChange={(v) =>
                                        setValue("timezone", v, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="timezone"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {TIMEZONE_OPTIONS.map((tz) => (
                                            <SelectItem
                                                key={tz.value}
                                                value={tz.value}
                                            >
                                                {tz.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {errors.timezone ? (
                                    <p className="text-xs text-destructive">
                                        {errors.timezone.message}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground">
                                        Batas hari operasional dan reset
                                        invoice.
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="address">
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                        Alamat Lengkap
                                    </span>
                                </Label>
                                <Textarea
                                    id="address"
                                    rows={3}
                                    placeholder="Jl. Contoh No. 123, Kota..."
                                    {...register("address")}
                                />
                                {errors.address && (
                                    <p className="text-xs text-destructive">
                                        {errors.address.message}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4 sm:col-span-2">
                                <div className="space-y-0.5">
                                    <Label
                                        htmlFor="isActive"
                                        className="text-sm font-medium"
                                    >
                                        Status Operasional Toko
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        {watched.isActive
                                            ? "Toko aktif dan siap menerima transaksi kasir."
                                            : "Toko nonaktif / sedang tutup sementara."}
                                    </p>
                                </div>
                                <Switch
                                    id="isActive"
                                    checked={Boolean(watched.isActive)}
                                    onCheckedChange={(v) =>
                                        setValue("isActive", v, {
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
                                disabled={!isDirty || isUpdating}
                                onClick={() =>
                                    reset(mapToProfileFormValues(data))
                                }
                            >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Reset
                            </Button>
                            <Button
                                type="submit"
                                disabled={!isDirty || isUpdating}
                            >
                                <Save className="mr-2 h-4 w-4" />
                                {isUpdating ? "Menyimpan..." : "Simpan Profil"}
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <ImageIcon className="h-5 w-5 text-primary" />
                                <CardTitle className="text-lg">
                                    Logo &amp; Banner Toko
                                </CardTitle>
                            </div>
                            <CardDescription>
                                Kelola Gambar Logo dan Banner untuk ditampilkan
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-5 sm:grid-cols-3">
                            <div className="sm:col-span-1">
                                <ImageUploadField
                                    id="logoUpload"
                                    storeSlug={data.store.slug}
                                    mediaType="logo"
                                    label="Logo Toko"
                                    hint="Rasio 1:1 • PNG, JPG, atau WebP (Maks. 2MB)"
                                    value={watched.logoUrl ?? ""}
                                    error={errors.logoUrl?.message}
                                    previewClassName="aspect-square max-h-48"
                                    accentClassName="bg-sky-500/15 text-sky-600 dark:text-sky-400"
                                    onChangeValue={(url) =>
                                        setValue("logoUrl", url, {
                                            shouldDirty: false, // Tidak memicu "Perubahan belum disimpan" karena upload berjalan mandiri
                                            shouldValidate: true,
                                        })
                                    }
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <ImageUploadField
                                    id="bannerUpload"
                                    storeSlug={data.store.slug}
                                    mediaType="banner"
                                    label="Banner Toko"
                                    hint="Rasio 16:9 • PNG, JPG, atau WebP (Maks. 2MB)"
                                    value={watched.bannerUrl ?? ""}
                                    error={errors.bannerUrl?.message}
                                    previewClassName="aspect-[16/9] max-h-48"
                                    accentClassName="bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                                    onChangeValue={(url) =>
                                        setValue("bannerUrl", url, {
                                            shouldDirty: false,
                                            shouldValidate: true,
                                        })
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Kolom Kanan (1/3): Kartu Preview Ringkas Cabang */}
                <div className="space-y-6">
                    <Card className="overflow-hidden">
                        <div className="relative h-28 w-full bg-muted">
                            {watched.bannerUrl ? (
                                <img
                                    src={watched.bannerUrl}
                                    alt="Banner toko"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                    Preview Banner
                                </div>
                            )}
                            <Badge
                                variant={
                                    watched.isActive ? "default" : "destructive"
                                }
                                className="absolute right-3 top-3"
                            >
                                {watched.isActive ? "Aktif" : "Nonaktif"}
                            </Badge>
                        </div>

                        <CardContent className="pt-4">
                            <div className="flex items-start gap-3">
                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border bg-background">
                                    {watched.logoUrl ? (
                                        <img
                                            src={watched.logoUrl}
                                            alt="Logo toko"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-xs font-semibold">
                                            POS
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">
                                        {watched.name || "Nama Toko"}
                                    </p>
                                    <p className="truncate font-mono text-xs text-muted-foreground">
                                        {watched.phoneNumber}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 space-y-2 border-t pt-3 text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <Globe className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                        {watched.timezone} (
                                        {watched.currencyCode})
                                    </span>
                                </div>
                                <p className="line-clamp-2">
                                    {watched.address || "Alamat belum diisi"}
                                </p>
                                <div className="flex gap-2">
                                    <Input
                                        id="joinCode"
                                        value={data.store.joinCode || "-"}
                                        readOnly
                                        className="bg-muted font-mono"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleCopyCode}
                                        disabled={!data.store.joinCode}
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="mr-2 h-4 w-4 text-emerald-600" />
                                                Tersalin
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="mr-2 h-4 w-4" />
                                                Salin
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    );
}
