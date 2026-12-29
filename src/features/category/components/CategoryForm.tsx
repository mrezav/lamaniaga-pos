"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input"; // Tetap pakai ini untuk style border input, bukan wrapper form
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { useCategoryMutations } from "../hooks/use-category-mutation";

import { toast } from "sonner";
import { CategoryInput, categorySchema } from "../schemas/category-schema";
import { useEffect } from "react";
import { CategoryRow } from "@/db/schema";
import { VoiceMicButton } from "@/components/shared/VoiceMicButton";

interface CategoryFormProps {
    storeSlug: string;
    categoryId?: string;
    initialData?: CategoryRow;
    serverError?: string;
}

export function CategoryForm({
    categoryId,
    storeSlug,
    initialData,
    serverError,
}: CategoryFormProps) {
    const router = useRouter();
    const { createCategory, isCreating, updateCategory, isUpdating } =
        useCategoryMutations(storeSlug, categoryId);
    const isEditMode = !!categoryId;
    const isSubmitting = isCreating || isUpdating;

    const {
        register,
        handleSubmit,
        reset,
        setError,
        setValue,
        formState: { errors },
    } = useForm<CategoryInput>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: initialData?.name ?? "",
            description: initialData?.description ?? "",
        },
    });

    useEffect(() => {
        if (initialData) {
            reset({
                name: initialData.name,
                description: initialData.description ?? "",
            });
        }
    }, [initialData, reset]);

    // =========================================================================
    // KONDISI A: JIKA TERJADI ERROR DI SERVER (Permission Denied / DB Error)
    // =========================================================================
    if (serverError) {
        return (
            <div className="w-full p-5 border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/30 rounded-2xl space-y-4 shadow-xs">
                <div className="flex items-center gap-2.5 text-red-800 dark:text-red-300 font-semibold text-sm">
                    <div className="p-1.5 bg-red-100 dark:bg-red-900/50 rounded-lg text-red-600 dark:text-red-400">
                        <AlertCircle className="h-4 w-4"></AlertCircle>
                    </div>
                    Akses Ditolak / Gagal Memuat Data
                </div>
                <p className="text-xs text-red-600 dark:text-red-300 font-medium leading-relaxed bg-card border border-red-100 dark:border-red-900/50 p-3 rounded-xl">
                    {serverError}
                </p>
                <div className="flex gap-2 pt-2 border-t border-red-100/60 dark:border-red-900/40">
                    <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl h-10 px-4 border-border bg-card text-foreground hover:bg-muted dark:border-border dark:bg-muted/40 dark:text-foreground dark:hover:bg-muted transition-all"
                        onClick={() =>
                            router.push(`/stores/${storeSlug}/categories`)
                        }
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Kembali ke Daftar Kategori
                    </Button>
                </div>
            </div>
        );
    }

    // Handler eksekusi submit data
    async function onSubmit(values: CategoryInput) {
        try {
            let response;
            if (isEditMode && categoryId) {
                response = await updateCategory(values);
            } else {
                response = await createCategory(values);
            }

            // JIKA SERVER MENOLAK KARENA VALIDASI AMAN BERLAPIS GAGAL:
            if (response && !response.success && response.validationErrors) {
                // Lakukan perulangan untuk setiap field error yang dikirim oleh server
                Object.entries(response.validationErrors).forEach(
                    ([field, messages]) => {
                        if (messages && messages.length > 0) {
                            setError(field as keyof CategoryInput, {
                                type: "server", // Menandakan ini error kiriman dari server
                                message: messages[0], // Ambil baris pesan error pertama kustom Anda
                            });
                        }
                    },
                );

                toast.error("Validasi Gagal", {
                    description: "Silahkan periksa kembali input anda",
                });
                return;
            }

            toast.success(
                isEditMode
                    ? "Berhasil memperbarui kategori"
                    : "Berhasil membuat kategori",
            );
            router.push(`/stores/${storeSlug}/categories`);
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Terjadi masalah internal";
            toast.error("Gagal Menyimpan", {
                description: message,
                duration: 3000,
            });
            console.error(err);
        }
    }

    // =========================================================================
    // KONDISI B: ALUR NORMAL (Jika Server Berhasil Mengambil Data)
    // =========================================================================
    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mx-auto">
            {/* GRID LAYOUT UNTUK INPUT */}
            <div className="grid grid-cols-1 gap-6 bg-card p-6 rounded-2xl border border-border shadow-sm">
                {/* KIRI: INPUT NAMA */}
                <div className="space-y-2">
                    <label
                        htmlFor="name"
                        className="text-sm font-semibold text-foreground"
                    >
                        Nama Kategori
                    </label>
                    <div className="relative flex items-center">
                        <Input
                            id="name"
                            placeholder="Contoh: Elektronik, Pakaian"
                            disabled={isCreating}
                            className="bg-background border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-teal-500"
                            {...register("name")}
                        />
                        <div className="absolute right-2">
                            <VoiceMicButton
                                fieldName="name"
                                fieldType="text"
                                setValue={setValue}
                                storeSlug={storeSlug}
                            ></VoiceMicButton>
                        </div>
                    </div>
                    {errors.name && (
                        <p className="text-xs font-medium text-red-500 dark:text-red-400 mt-1">
                            {errors.name.message}
                        </p>
                    )}
                </div>

                {/* FULL WIDTH DI BAWAH: DESKRIPSI */}
                <div className="flex flex-col space-y-2 md:col-span-2">
                    <label
                        htmlFor="description"
                        className="text-sm font-semibold text-foreground"
                    >
                        Deskripsi{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                            (Opsional)
                        </span>
                    </label>
                    <div className="relative flex items-center">
                        <textarea
                            id="description"
                            placeholder="Masukkan penjelasan mengenai kategori ini..."
                            disabled={isCreating}
                            rows={4}
                            className="flex w-full rounded-xl border border-border bg-background px-3 py-4 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none transition-all"
                            {...register("description")}
                        />
                        <div className="absolute right-1 top-2">
                            <VoiceMicButton
                                fieldName="description"
                                fieldType="text"
                                setValue={setValue}
                                storeSlug={storeSlug}
                            ></VoiceMicButton>
                        </div>
                    </div>
                    {errors.description && (
                        <p className="text-xs font-medium text-red-500 dark:text-red-400 mt-1">
                            {errors.description.message}
                        </p>
                    )}
                </div>
            </div>

            {/* TOMBOL AKSI (FOOTER) */}
            <div className="flex gap-3 justify-end border-t border-border pt-5 mt-6">
                <Button
                    type="button"
                    variant="outline"
                    disabled={isCreating}
                    className="rounded-xl h-11 px-6 border-border bg-background text-foreground hover:bg-muted dark:border-border dark:bg-muted/40 dark:text-foreground dark:hover:bg-muted transition-all"
                    onClick={() =>
                        router.push(`/stores/${storeSlug}/categories`)
                    }
                >
                    Batal
                </Button>
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl h-11 px-6 bg-teal-600 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-medium transition-all shadow-sm"
                >
                    {isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {isSubmitting
                        ? "Menyimpan..."
                        : isEditMode
                          ? "Perbarui"
                          : "Simpan"}
                </Button>
            </div>
        </form>
    );
}
