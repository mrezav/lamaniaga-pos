"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    ProductInput,
    productSchema,
} from "@/features/product/schemas/product-schema";
import { toast } from "sonner";
import { useCategoryList } from "@/features/category/hooks/use-categories";
import { useProductMutations } from "../hooks/use-product-mutations";
import ProductVariantsForm from "./ProductVariantForm";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { VoiceMicButton } from "@/components/shared/VoiceMicButton";
import imageCompression from "browser-image-compression";

interface CreateProductFormProps {
    storeSlug: string;
}

// Asumsi kondisi awal untuk variants tunggal / default
const defaultVariantValue = [
    {
        sku: "",
        price: 0,
        stock: 0,
        unit: "pcs",
        size: "",
        color: "",
    },
];

export function CreateProductForm({ storeSlug }: CreateProductFormProps) {
    const router = useRouter();
    const [imagePreview, setImagePreview] = useState<string>("");
    const { createProduct, isCreating } = useProductMutations(storeSlug);

    const {
        register,
        handleSubmit,
        reset,
        setError,
        watch,
        setValue,
        getValues,
        control,
        formState: { errors },
    } = useForm<ProductInput>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: "",
            merk: "",
            categoryId: "",
            description: "",
            imageUrl: "",
            imageFile: null,
            isActive: true,
            hasVariants: false,
            variants: defaultVariantValue,
        },
    });

    const { fields, append, remove, replace } = useFieldArray({
        control: control,
        name: "variants",
    });

    const hasVariants = watch("hasVariants");
    // const watchVariants = watch("variants");

    // Efek untuk reset data variants ketika switch hasVariants dimatikan (false)
    useEffect(() => {
        if (!hasVariants) {
            // replace(defaultVariantValue);
            reset({
                ...getValues(),
                variants: defaultVariantValue,
            });
        }
    }, [hasVariants, replace]);

    const { data: categoryListData, error: errorCategory } =
        useCategoryList(storeSlug);

    const [isCompressing, setIsCompressing] = useState(false);

    async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        console.log("file dipilih:", file);
        if (!file) return;

        try {
            setIsCompressing(true);

            const compressedBlob = await imageCompression(file, {
                maxSizeMB: 0.3,
                maxWidthOrHeight: 1024,
                useWebWorker: true,
                fileType: "image/webp",
            });

            const newName = file.name.replace(/\.[^/.]+$/, ".webp");
            const compressedFile = new File([compressedBlob], newName, {
                type: "image/webp",
                lastModified: Date.now(),
            });

            if (imagePreview) URL.revokeObjectURL(imagePreview);
            const preview = URL.createObjectURL(compressedFile);

            console.log("preview URL:", preview, "size:", compressedFile.size);
            setImagePreview(preview);
            setValue("imageFile", compressedFile, {
                shouldValidate: true,
                shouldDirty: true,
            });
        } catch (error) {
            console.error("Error kompresi:", error);
            toast.error("Gagal memproses gambar.");
        } finally {
            setIsCompressing(false);
        }
    }

    async function onSubmit(values: ProductInput) {
        try {
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("merk", values.merk);
            formData.append(
                "categoryId",
                values.categoryId ? String(values.categoryId) : "",
            );
            formData.append("description", values.description ?? "");
            formData.append("isActive", String(values.isActive));
            formData.append("hasVariants", String(values.hasVariants));
            formData.append("variants", JSON.stringify(values.variants));

            if (values.imageFile instanceof File) {
                formData.append("imageFile", values.imageFile);
            }

            const response = await createProduct(formData);

            if (response && !response.success && response.validationErrors) {
                Object.entries(response.validationErrors).forEach(
                    ([field, messages]) => {
                        if (messages && messages.length > 0) {
                            setError(field as keyof ProductInput, {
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
            router.push(`/stores/${storeSlug}/products`);
        } catch (error) {
            console.error(error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Terjadi kesalahan saat menyimpan produk.",
            );
        }
    }

    const galleryInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    function handleRemoveImage() {
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview("");
        setValue("imageFile", null);
        if (galleryInputRef.current) galleryInputRef.current.value = "";
        if (cameraInputRef.current) cameraInputRef.current.value = "";
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mx-auto">
            {/* INPUT UTAMA PRODUK */}
            <div className="grid grid-cols-1 gap-6 bg-card p-6 rounded-2xl border border-border shadow-sm">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground flex items-center h-5">
                        Nama Produk
                    </label>
                    <div className="relative flex items-center">
                        <Input
                            {...register("name")}
                            className="h-10 pr-10 focus-visible:ring-teal-500"
                            placeholder="Masukkan Nama Produk"
                        />
                        <div className="absolute right-2">
                            <VoiceMicButton
                                fieldName="name"
                                fieldType="text"
                                setValue={setValue}
                                storeSlug={storeSlug}
                            />
                        </div>
                    </div>
                    {errors.name && (
                        <p className="text-xs text-red-500 dark:text-red-400">
                            {errors.name.message}
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-foreground flex items-center h-5">
                            Merk
                        </label>
                        <div className="relative flex items-center">
                            <Input
                                {...register("merk")}
                                className="focus-visible:ring-teal-500 pr-10 h-10"
                                placeholder="Contoh: Merk Lokal"
                            />
                            <div className="absolute right-2">
                                <VoiceMicButton
                                    fieldName="merk"
                                    fieldType="text"
                                    setValue={setValue}
                                    storeSlug={storeSlug}
                                />
                            </div>
                        </div>
                        {errors.merk && (
                            <p className="text-xs text-red-500 dark:text-red-400">
                                {errors.merk.message}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-foreground flex items-center justify-between">
                            <span>Kategori</span>
                            {errorCategory && (
                                <span className="text-xs font-bold text-red-600 dark:text-red-400">
                                    {errorCategory.message}
                                </span>
                            )}
                        </label>
                        <select
                            className="w-full h-10 rounded-lg border border-border px-3 py-2 text-sm bg-card text-foreground focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                            {...register("categoryId")}
                        >
                            <option value="">Pilih Kategori</option>
                            {categoryListData?.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                        {errors.categoryId && (
                            <p className="text-xs text-red-500 dark:text-red-400">
                                {errors.categoryId.message}
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground flex items-center h-5">
                        Deskripsi Produk
                    </label>
                    <div className="relative">
                        <Textarea
                            {...register("description")}
                            placeholder="Masukkan Penjelasan Produk"
                            rows={5}
                            className="focus-visible:ring-teal-500 pr-10"
                        />
                        <div className="absolute right-2 top-2">
                            <VoiceMicButton
                                fieldName="description"
                                fieldType="text"
                                setValue={setValue}
                                storeSlug={storeSlug}
                            />
                        </div>
                    </div>
                    {errors.description && (
                        <p className="text-xs text-red-500 dark:text-red-400">
                            {errors.description.message}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <label className="text-sm mb-2 font-semibold text-foreground">
                        Gambar Produk (Maksimal 2MB)
                    </label>

                    {/* Input File Galeri (hidden) */}
                    <input
                        ref={galleryInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                    {/* Input Kamera Belakang (hidden) */}
                    <input
                        ref={cameraInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                            {/* Hanya 1 tombol Ambil Foto & disembunyikan di desktop (md:hidden) */}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => cameraInputRef.current?.click()}
                                className="flex-1 sm:flex-none md:hidden gap-2 rounded-xl border-teal-200 dark:border-teal-800/60 hover:bg-teal-50 dark:hover:bg-teal-950/50"
                            >
                                <Camera className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                                Ambil Foto
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => galleryInputRef.current?.click()}
                                className="flex-1 sm:flex-none gap-2 rounded-xl"
                            >
                                <Upload className="h-4 w-4" />
                                Pilih File
                            </Button>
                        </div>

                        {imagePreview && (
                            <div className="relative w-24 h-24 rounded-xl border-2 border-dashed border-teal-200 dark:border-teal-800 overflow-hidden bg-muted/50 shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    aria-label="Hapus gambar"
                                    className="absolute right-1 top-1 rounded-full bg-background/85 p-1 text-foreground shadow-sm hover:bg-background transition"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        )}
                    </div>

                    {errors.imageFile && (
                        <p className="text-xs text-red-500 dark:text-red-400">
                            {errors.imageFile?.message as string}
                        </p>
                    )}
                </div>
            </div>

            {/* SEKSI PILIHAN VARIAN (SWITCH) */}
            <div className="flex items-center justify-between bg-teal-50/50 dark:bg-teal-950/30 p-4 rounded-2xl border border-teal-100 dark:border-teal-900/50">
                <div className="space-y-0.5">
                    <label
                        htmlFor="hasVariants"
                        className="text-sm font-semibold text-foreground cursor-pointer"
                    >
                        Varian Produk
                    </label>
                    <p className="text-xs text-muted-foreground">
                        Aktifkan jika produk ini memiliki variasi seperti ukuran
                        atau warna.
                    </p>
                </div>
                {/* Komponen Switch Cantik */}
                <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                        id="hasVariants"
                        type="checkbox"
                        className="sr-only peer"
                        {...register("hasVariants")}
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                </label>
            </div>

            {/* FORM SINGLE VARIANT (Kondisi hasVariants = FALSE) */}
            {!hasVariants && (
                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-4">
                    <p className="text-sm font-semibold text-foreground border-b border-border pb-2">
                        Informasi Stok & Harga
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                        <div className="space-y-2">
                            <label className="text-xs font-muted text-muted-foreground">
                                SKU (Opsional)
                            </label>
                            <Input
                                {...register("variants.0.sku")}
                                placeholder="KA-XH-XXX1"
                                className="focus-visible:ring-teal-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-muted text-muted-foreground">
                                Harga
                            </label>
                            <div className="relative flex items-center">
                                <Input
                                    type="number"
                                    step="0.01"
                                    {...register("variants.0.price", {
                                        valueAsNumber: true,
                                    })}
                                    className="focus-visible:ring-teal-500 pr-10"
                                />
                                <div className="absolute right-2">
                                    <VoiceMicButton
                                        fieldName="variants.0.price"
                                        fieldType="number"
                                        setValue={setValue}
                                        storeSlug={storeSlug}
                                    />
                                </div>
                            </div>
                            {errors.variants?.[0]?.price && (
                                <p className="text-xs text-red-500 dark:text-red-400">
                                    {errors.variants?.[0]?.price?.message}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-muted text-muted-foreground">
                                Stok
                            </label>
                            <div className="relative flex items-center">
                                <Input
                                    type="number"
                                    {...register("variants.0.stock", {
                                        valueAsNumber: true,
                                    })}
                                    className="focus-visible:ring-teal-500 pr-10"
                                />
                                <div className="absolute right-2">
                                    <VoiceMicButton
                                        fieldName="variants.0.stock"
                                        fieldType="number"
                                        setValue={setValue}
                                        storeSlug={storeSlug}
                                    />
                                </div>
                            </div>
                            {errors.variants?.[0]?.stock && (
                                <p className="text-xs text-red-500 dark:text-red-400">
                                    {errors.variants?.[0]?.stock?.message}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-muted text-muted-foreground">
                                Unit
                            </label>
                            <div className="relative flex items-center">
                                <Input
                                    {...register("variants.0.unit")}
                                    className="focus-visible:ring-teal-500"
                                />
                                <div className="absolute right-2">
                                    <VoiceMicButton
                                        fieldName="variants.0.unit"
                                        fieldType="text"
                                        setValue={setValue}
                                        storeSlug={storeSlug}
                                    />
                                </div>
                            </div>
                            {errors.variants?.[0]?.stock && (
                                <p className="text-xs text-red-500 dark:text-red-400">
                                    {errors.variants?.[0]?.unit?.message}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-muted text-muted-foreground">
                                Ukuran (Opsional)
                            </label>
                            <div className="relative flex items-center">
                                <Input
                                    {...register("variants.0.size")}
                                    placeholder="L/XL"
                                    className="focus-visible:ring-teal-500"
                                />
                                <div className="absolute right-2">
                                    <VoiceMicButton
                                        fieldName="variants.0.size"
                                        fieldType="text"
                                        setValue={setValue}
                                        storeSlug={storeSlug}
                                    />
                                </div>
                            </div>
                            {errors.variants?.[0]?.size && (
                                <p className="text-xs text-red-500 dark:text-red-400">
                                    {errors.variants?.[0]?.size?.message}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-muted text-muted-foreground">
                                Warna (Opsional)
                            </label>
                            <div className="relative flex items-center">
                                <Input
                                    {...register("variants.0.color")}
                                    placeholder="Hitam"
                                    className="focus-visible:ring-teal-500"
                                />
                                <div className="absolute right-2">
                                    <VoiceMicButton
                                        fieldName="variants.0.color"
                                        fieldType="text"
                                        setValue={setValue}
                                        storeSlug={storeSlug}
                                    />
                                </div>
                            </div>
                            {errors.variants?.[0]?.color && (
                                <p className="text-xs text-red-500 dark:text-red-400">
                                    {errors.variants?.[0]?.color?.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* FORM MULTIPLE VARIANTS (Kondisi hasVariants = TRUE) */}
            {hasVariants && (
                <ProductVariantsForm
                    setValue={setValue}
                    storeSlug={storeSlug}
                    control={control}
                    register={register}
                    errors={errors}
                />
            )}

            {/* SWITCH AKTIF / MATI PRODUK */}
            <div className="flex items-center gap-3 bg-card p-4 rounded-xl border border-border shadow-sm w-fit">
                <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        {...register("isActive")}
                    />
                    <div className="w-9 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
                <span className="text-sm font-medium text-foreground">
                    Tampilkan produk di toko (Aktif)
                </span>
            </div>

            {/* ACTIONS BUTTON */}
            <Button
                type="submit"
                disabled={isCreating || isCompressing}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white h-11 rounded-xl font-medium transition shadow-sm"
            >
                {isCompressing ? (
                    "Memproses gambar..."
                ) : isCreating ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Menyimpan ke sistem...
                    </>
                ) : (
                    "Simpan Informasi Produk"
                )}
            </Button>
        </form>
    );
}
