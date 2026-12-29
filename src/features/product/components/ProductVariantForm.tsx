import { VoiceMicButton } from "@/components/shared/VoiceMicButton";
import {
    Control,
    UseFormRegister,
    FieldErrors,
    FieldValues,
    useFieldArray,
    FieldArrayPath,
    FieldPath,
    FieldArray,
    UseFormSetValue,
} from "react-hook-form";

interface ProductVariantsFormProps<T extends FieldValues> {
    setValue: UseFormSetValue<any>;
    storeSlug: string;
    control: Control<T>;
    register: UseFormRegister<T>;
    errors: FieldErrors<T>;
    onVariantDelete?: (id: string) => void;
}

// 1. Biarkan T murni extends FieldValues agar Parent bisa melakukan inferensi dengan sempurna
export default function ProductVariantForm<T extends FieldValues>({
    setValue,
    storeSlug,
    control,
    register,
    errors,
    onVariantDelete,
}: ProductVariantsFormProps<T>) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: "variants" as FieldArrayPath<T>,
    });

    const handleRemove = (index: number) => {
        const currentVariant = control._formValues.variants?.[index];
        if (currentVariant?.id && onVariantDelete) {
            onVariantDelete(currentVariant.id); // Kirim ID ke parent!
        }
        remove(index);
    };

    // 2. Ubah errors menjadi Record agar kita bisa membaca property 'variants'
    // tanpa komplain dari TypeScript dan tanpa menggunakan 'any'
    const errorsRecord = errors as Record<string, unknown>;
    const totalVariantsErrors = errorsRecord.variants as
        | Array<Record<string, { message?: string }> | undefined>
        | undefined;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-foreground">
                    Daftar Variasi Produk
                </h3>
                <button
                    type="button"
                    onClick={() =>
                        append({
                            sku: "",
                            price: 0,
                            stock: 0,
                            unit: "pcs",
                            size: "",
                            color: "",
                        } as unknown as FieldArray<T, FieldArrayPath<T>>)
                    }
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 transition"
                >
                    + Tambah Varian
                </button>
            </div>

            {/* Loop Item Varian */}
            {fields.map((field, index) => {
                const variantErrors = totalVariantsErrors?.[index];

                return (
                    <div
                        key={field.id}
                        className="rounded-xl border border-teal-400/80 dark:border-teal-700/70 bg-card p-4 pt-9 shadow-sm relative overflow-hidden"
                    >
                        {/* Ribbon Penanda Varian */}
                        <div className="absolute top-0 left-0 bg-teal-500 dark:bg-teal-600 text-white text-[10px] font-bold px-3 py-1 rounded-br-lg">
                            Varian #{index + 1}
                        </div>

                        {/* Tombol Hapus di kanan atas agar sejajar ribbon */}
                        {fields.length > 1 && (
                            <button
                                type="button"
                                onClick={() => handleRemove(index)}
                                className="absolute top-1.5 right-3 text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium transition"
                            >
                                Hapus
                            </button>
                        )}

                        {/* 1 kolom di HP kecil, 2 kolom di HP besar/tablet (sm), 6 kolom di desktop (lg) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                            {/* Input SKU */}
                            <div className="min-w-0">
                                <label className="text-xs font-medium text-muted-foreground block mb-1">
                                    SKU (Opsional)
                                </label>
                                <input
                                    {...register(
                                        `variants.${index}.sku` as FieldPath<T>,
                                    )}
                                    placeholder="Contoh: KA-PE-XXX1"
                                    className="border border-border bg-background text-foreground placeholder:text-muted-foreground/70 px-3 py-2 w-full rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                                />
                                {variantErrors?.sku?.message && (
                                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                        {variantErrors.sku.message}
                                    </p>
                                )}
                            </div>

                            {/* Input Harga */}
                            <div className="min-w-0">
                                <label className="text-xs font-medium text-muted-foreground block mb-1">
                                    Harga
                                </label>
                                <div className="relative flex items-center">
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        {...register(
                                            `variants.${index}.price` as FieldPath<T>,
                                            { valueAsNumber: true },
                                        )}
                                        placeholder="0"
                                        className="border border-border bg-background text-foreground placeholder:text-muted-foreground/70 px-3 py-2 pr-10 w-full rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                                    />
                                    <div className="absolute right-2">
                                        <VoiceMicButton
                                            fieldName={`variants.${index}.price`}
                                            fieldType="number"
                                            setValue={setValue}
                                            storeSlug={storeSlug}
                                        />
                                    </div>
                                </div>
                                {variantErrors?.price?.message && (
                                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                        {variantErrors.price.message}
                                    </p>
                                )}
                            </div>

                            {/* Input Stok */}
                            <div className="min-w-0">
                                <label className="text-xs font-medium text-muted-foreground block mb-1">
                                    Stok
                                </label>
                                <div className="relative flex items-center">
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        step="1"
                                        min="0"
                                        {...register(
                                            `variants.${index}.stock` as FieldPath<T>,
                                            { valueAsNumber: true },
                                        )}
                                        placeholder="0"
                                        className="border border-border bg-background text-foreground placeholder:text-muted-foreground/70 px-3 py-2 pr-10 w-full rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                                    />
                                    <div className="absolute right-2">
                                        <VoiceMicButton
                                            fieldName={`variants.${index}.stock`}
                                            fieldType="number"
                                            setValue={setValue}
                                            storeSlug={storeSlug}
                                        />
                                    </div>
                                </div>
                                {variantErrors?.stock?.message && (
                                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                        {variantErrors.stock.message}
                                    </p>
                                )}
                            </div>

                            {/* Input Unit */}
                            <div className="min-w-0">
                                <label className="text-xs font-medium text-muted-foreground block mb-1">
                                    Unit
                                </label>
                                <div className="relative flex items-center">
                                    <input
                                        {...register(
                                            `variants.${index}.unit` as FieldPath<T>,
                                        )}
                                        placeholder="pcs"
                                        className="border border-border bg-background text-foreground placeholder:text-muted-foreground/70 px-3 py-2 pr-10 w-full rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                                    />
                                    <div className="absolute right-2">
                                        <VoiceMicButton
                                            fieldName={`variants.${index}.unit`}
                                            fieldType="text"
                                            setValue={setValue}
                                            storeSlug={storeSlug}
                                        />
                                    </div>
                                </div>
                                {variantErrors?.unit?.message && (
                                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                        {variantErrors.unit.message}
                                    </p>
                                )}
                            </div>

                            {/* Input Ukuran */}
                            <div className="min-w-0">
                                <label className="text-xs font-medium text-muted-foreground block mb-1">
                                    Ukuran (Opsional)
                                </label>
                                <div className="relative flex items-center">
                                    <input
                                        {...register(
                                            `variants.${index}.size` as FieldPath<T>,
                                        )}
                                        placeholder="L / XL"
                                        className="border border-border bg-background text-foreground placeholder:text-muted-foreground/70 px-3 py-2 pr-10 w-full rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                                    />
                                    <div className="absolute right-2">
                                        <VoiceMicButton
                                            fieldName={`variants.${index}.size`}
                                            fieldType="text"
                                            setValue={setValue}
                                            storeSlug={storeSlug}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Input Warna */}
                            <div className="min-w-0">
                                <label className="text-xs font-medium text-muted-foreground block mb-1">
                                    Warna (Opsional)
                                </label>
                                <div className="relative flex items-center">
                                    <input
                                        {...register(
                                            `variants.${index}.color` as FieldPath<T>,
                                        )}
                                        placeholder="Hitam"
                                        className="border border-border bg-background text-foreground placeholder:text-muted-foreground/70 px-3 py-2 pr-10 w-full rounded-md text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
                                    />
                                    <div className="absolute right-2">
                                        <VoiceMicButton
                                            fieldName={`variants.${index}.color`}
                                            fieldType="text"
                                            setValue={setValue}
                                            storeSlug={storeSlug}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
