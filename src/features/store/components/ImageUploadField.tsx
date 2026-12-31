"use client";

import { useRef, useState } from "react";
import { useUploadStoreMedia } from "../hooks/use-upload-store-media";
import { Check, Loader2, Upload, X } from "lucide-react";
import { Label } from "@/components/ui/label";

interface ImageUploadFieldProps {
    id: string;
    storeSlug: string;
    mediaType: "logo" | "banner";
    label: string;
    hint: string;
    value: string;
    error?: string;
    previewClassName?: string;
    accentClassName?: string;
    onChangeValue: (url: string) => void;
}

export function ImageUploadField({
    id,
    storeSlug,
    mediaType,
    label,
    hint,
    value,
    error,
    previewClassName = "aspect-square max-h-48",
    accentClassName = "bg-primary/10 text-primary",
    onChangeValue,
}: ImageUploadFieldProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [justUploaded, setJustUploaded] = useState(false);

    const {
        mutateAsync: uploadMedia,
        isPending: isUploading,
        error: uploadError,
    } = useUploadStoreMedia(storeSlug);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const publicUrl = await uploadMedia({ file, type: mediaType });
            onChangeValue(publicUrl);
            setJustUploaded(true);
            setTimeout(() => setJustUploaded(false), 2500);
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    return (
        <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor={id} className="text-sm font-medium">
                    {label}
                </Label>
                {justUploaded && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                        <Check className="h-3 w-3" />
                        Terpasang
                    </span>
                )}
            </div>

            <input
                ref={fileInputRef}
                id={id}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={isUploading}
                onChange={handleFileChange}
            />

            <div
                role="button"
                tabIndex={0}
                onClick={() => !isUploading && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !isUploading) {
                        e.preventDefault();
                        fileInputRef.current?.click();
                    }
                }}
                className={`group relative flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border/80 bg-muted/25 transition-all hover:border-primary/60 hover:bg-muted/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${previewClassName}`}
            >
                {isUploading ? (
                    <div className="flex flex-col items-center gap-2 p-4 text-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-xs font-medium text-foreground">
                                Mengunggah {label.toLowerCase()}...
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                Mohon tunggu sebentar
                            </p>
                        </div>
                    </div>
                ) : value ? (
                    <>
                        <img
                            src={value}
                            alt={label}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />

                        {/* Overlay aksi khusus Desktop (hover) */}
                        <div className="absolute inset-0 hidden items-center justify-center gap-2 bg-black/55 opacity-0 backdrop-blur-[1px] transition-opacity duration-200 md:flex md:group-hover:opacity-100">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-900 shadow-sm">
                                <Upload className="h-3.5 w-3.5" />
                                Ganti
                            </span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChangeValue("");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-destructive px-2.5 py-1.5 text-xs font-medium text-destructive-foreground shadow-sm transition hover:bg-destructive/90"
                                title={`Hapus ${label.toLowerCase()}`}
                            >
                                <X className="h-3.5 w-3.5" />
                                Hapus
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-2 p-4 text-center">
                        <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${accentClassName}`}
                        >
                            <Upload className="h-4 w-4" />
                        </span>
                        <div className="space-y-0.5">
                            <p className="text-xs font-medium text-foreground">
                                Pilih atau klik untuk unggah
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                                {hint}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Tombol aksi selalu terlihat di layar Mobile saat gambar sudah ada */}
            {value && !isUploading && (
                <div className="flex items-center gap-2 md:hidden">
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground shadow-xs transition active:scale-[0.98] hover:bg-muted"
                    >
                        <Upload className="h-3.5 w-3.5" />
                        Ganti
                    </button>
                    <button
                        type="button"
                        onClick={() => onChangeValue("")}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive transition active:scale-[0.98] hover:bg-destructive/15"
                    >
                        <X className="h-3.5 w-3.5" />
                        Hapus
                    </button>
                </div>
            )}

            {(uploadError || error) && (
                <p className="text-xs font-medium text-destructive">
                    {uploadError instanceof Error ? uploadError.message : error}
                </p>
            )}
        </div>
    );
}
