"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Loader2,
    Store,
    UploadCloud,
    MapPin,
    Phone,
    Sparkles,
    Globe,
    Coins,
    StoreIcon,
    Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    createStoreSchema,
    type CreateStoreSchemaType,
} from "../schemas/store-schema";
import { useGenerateStoreSlug } from "../hooks/use-generate-store-slug";
import { useCreateStore } from "../hooks/use-create-store";
import {
    CURRENCY_OPTIONS,
    DEFAULT_CURRENCY,
    DEFAULT_TIMEZONE,
    TIMEZONE_OPTIONS,
} from "@/types";
export function StoreForm() {
    const router = useRouter();

    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [bannerPreview, setBannerPreview] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CreateStoreSchemaType>({
        resolver: zodResolver(createStoreSchema),
        defaultValues: {
            name: "",
            slug: "",
            address: "",
            phoneNumber: "",
            timezone: DEFAULT_TIMEZONE,
            currencyCode: DEFAULT_CURRENCY,
        },
    });

    const nameValue = watch("name");
    const slugValue = watch("slug");

    // Hook khusus untuk debounce & auto-generate slug
    const { isCheckingSlug } = useGenerateStoreSlug({
        name: nameValue,
        setValue,
    });

    // Hook mutasi khusus untuk upload logo/banner ke folder `profile` & simpan toko
    const { mutate: createStore, isPending: isLoading } = useCreateStore();

    const onSubmit = (data: CreateStoreSchemaType) => {
        createStore(data);
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setValue("logo", file, { shouldValidate: true });
        const reader = new FileReader();
        reader.onloadend = () => {
            setLogoPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setValue("banner", file, { shouldValidate: true });
        const reader = new FileReader();
        reader.onloadend = () => {
            setBannerPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Banner Upload Area */}
            <div className="relative h-64 w-full rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col items-center justify-center group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800">
                {bannerPreview ? (
                    <>
                        <img
                            src={bannerPreview}
                            alt="Banner Preview"
                            className="w-full h-full object-cover"
                        />
                        <label className="absolute inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white font-semibold gap-2">
                            <UploadCloud className="w-5 h-5" />
                            Ganti Banner Toko
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleBannerChange}
                                disabled={isLoading}
                            />
                        </label>
                    </>
                ) : (
                    <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full p-6 text-slate-500 dark:text-slate-400">
                        <UploadCloud className="w-8 h-8 text-slate-400 dark:text-slate-500 mb-2" />
                        <span className="font-semibold text-sm">
                            Unggah Banner Toko
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                            Format gambar (Maks. 5MB)
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleBannerChange}
                            disabled={isLoading}
                        />
                    </label>
                )}
                {errors.banner && (
                    <span className="absolute bottom-2 right-2 px-2 py-1 bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs rounded border border-red-100 dark:border-red-900/50">
                        {errors.banner.message as string}
                    </span>
                )}
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Left Column: Logo & Slug Preview */}
                <div className="space-y-6 flex flex-col items-center">
                    <div className="relative w-40 h-40 rounded-full bg-white dark:bg-slate-900 shadow-md dark:shadow-none border border-slate-100 dark:border-slate-700 flex items-center justify-center overflow-hidden group">
                        {logoPreview ? (
                            <>
                                <img
                                    src={logoPreview}
                                    alt="Logo Preview"
                                    className="w-full h-full object-cover"
                                />
                                <label className="absolute inset-0 bg-black/55 dark:bg-black/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-xs font-semibold gap-1">
                                    <UploadCloud className="w-4 h-4" />
                                    Ganti Logo
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleLogoChange}
                                        disabled={isLoading}
                                    />
                                </label>
                            </>
                        ) : (
                            <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full p-4 text-slate-400 dark:text-slate-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/60 transition-colors">
                                <Store className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-1" />
                                <span className="text-xs font-medium text-center">
                                    Pilih Logo
                                </span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleLogoChange}
                                    disabled={isLoading}
                                />
                            </label>
                        )}
                        {errors.logo && (
                            <span className="absolute bottom-2 px-2 py-0.5 bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-[10px] rounded border border-red-100 dark:border-red-900/50">
                                {errors.logo.message as string}
                            </span>
                        )}
                    </div>

                    <div className="w-full bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-2">
                        <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />{" "}
                            Auto-Generated Slug
                        </h3>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                readOnly
                                {...register("slug")}
                                className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono text-sm outline-none cursor-not-allowed"
                                placeholder="slug-toko-anda"
                            />
                            {isCheckingSlug && (
                                <Loader2 className="w-4 h-4 text-blue-500 dark:text-blue-400 animate-spin shrink-0" />
                            )}
                        </div>
                        {errors.slug && (
                            <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">
                                {errors.slug.message}
                            </p>
                        )}
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                            *Slug dihasilkan otomatis berdasarkan Nama Toko Anda
                            dan divalidasi keunikannya.
                        </p>
                    </div>
                </div>

                {/* Right Column: Store Details */}
                <div className="md:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                                <StoreIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />{" "}
                                Nama Toko{" "}
                                <span className="text-red-500 dark:text-red-400">
                                    *
                                </span>
                            </label>
                            <input
                                type="text"
                                required
                                {...register("name")}
                                disabled={isLoading}
                                className={`text-xs w-full px-4 py-3 border rounded-xl outline-none transition-all bg-slate-50/50 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium ${
                                    errors.name
                                        ? "border-red-300 dark:border-red-800 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/50"
                                        : "border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                }`}
                                placeholder="Contoh: Toko Sejahtera Sentosa"
                            />
                            {errors.name && (
                                <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                                <Phone className="w-4 h-4 text-slate-400 dark:text-slate-500" />{" "}
                                Nomor Telepon
                            </label>
                            <input
                                type="text"
                                {...register("phoneNumber")}
                                disabled={isLoading}
                                className={`text-xs w-full px-4 py-3 border rounded-xl outline-none transition-all bg-slate-50/50 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium ${
                                    errors.phoneNumber
                                        ? "border-red-300 dark:border-red-800 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/50"
                                        : "border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                }`}
                                placeholder="Contoh: 08123456789"
                            />
                            {errors.phoneNumber && (
                                <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">
                                    {errors.phoneNumber.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                                <Coins className="w-4 h-4 text-slate-400 dark:text-slate-500" />{" "}
                                Mata Uang
                            </label>
                            <select
                                {...register("currencyCode")}
                                disabled={isLoading}
                                className={`text-xs w-full px-4 py-3 border rounded-xl outline-none transition-all bg-slate-50/50 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100 font-medium ${
                                    errors.currencyCode
                                        ? "border-red-300 dark:border-red-800 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/50"
                                        : "border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                }`}
                            >
                                {CURRENCY_OPTIONS.map((curr) => (
                                    <option
                                        key={curr.value}
                                        value={curr.value}
                                        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                                    >
                                        {curr.label}
                                    </option>
                                ))}
                            </select>
                            {errors.currencyCode ? (
                                <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">
                                    {errors.currencyCode.message}
                                </p>
                            ) : (
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Mata uang bersifat permanen setelah toko
                                    dibuat.
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />{" "}
                                Zona Waktu Operasional
                            </label>
                            <select
                                {...register("timezone")}
                                disabled={isLoading}
                                className={`text-xs w-full px-4 py-3 border rounded-xl outline-none transition-all bg-slate-50/50 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100 font-medium ${
                                    errors.timezone
                                        ? "border-red-300 dark:border-red-800 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/50"
                                        : "border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                }`}
                            >
                                {TIMEZONE_OPTIONS.map((t) => (
                                    <option
                                        key={t.value}
                                        value={t.value}
                                        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                                    >
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                            {errors.timezone && (
                                <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">
                                    {errors.timezone.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500" />{" "}
                            Alamat Lengkap
                        </label>
                        <textarea
                            rows={4}
                            {...register("address")}
                            disabled={isLoading}
                            className={`text-xs w-full px-4 py-3 border rounded-xl outline-none transition-all bg-slate-50/50 dark:bg-slate-900/60 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium resize-none ${
                                errors.address
                                    ? "border-red-300 dark:border-red-800 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/50"
                                    : "border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            }`}
                            placeholder="Tulis alamat toko Anda secara rinci di sini..."
                        />
                        {errors.address && (
                            <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">
                                {errors.address.message}
                            </p>
                        )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.push("/stores")}
                            disabled={isLoading}
                            className="flex-1 h-12 rounded-xl text-base font-semibold border-slate-200 dark:border-slate-700 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading || isCheckingSlug || !slugValue}
                            className="flex-[2] h-12 rounded-xl text-base font-semibold bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white shadow-lg shadow-blue-100 dark:shadow-none hover:shadow-blue-200 transition-all flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Memproses Toko...
                                </>
                            ) : (
                                "Buat Toko Sekarang"
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </form>
    );
}
