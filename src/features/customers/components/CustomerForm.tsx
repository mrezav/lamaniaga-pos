// src/features/customer/components/CustomerForm.tsx
"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCustomerMutations } from "../hooks/useCustomerMutations";
import { createCustomerSchema, CustomerFormInput } from "../schemas/customer";
import { VoiceMicButton } from "@/components/shared/VoiceMicButton";

interface CustomerFormProps {
    storeSlug: string;
    initialData?: {
        id: string;
        name: string;
        phone: string | null;
        email: string | null;
        address: string | null;
        notes: string | null;
    };
}

export function CustomerForm({ storeSlug, initialData }: CustomerFormProps) {
    const router = useRouter();
    const isEditMode = Boolean(initialData);
    const {
        createCustomer,
        isCreatingCustomer,
        updateCustomer,
        isUpdatingCustomer,
    } = useCustomerMutations(storeSlug);

    const isSubmitting = isCreatingCustomer || isUpdatingCustomer;

    const {
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors },
    } = useForm<CustomerFormInput>({
        resolver: zodResolver(createCustomerSchema),
        defaultValues: {
            name: initialData?.name ?? "",
            phone: initialData?.phone ?? "",
            email: initialData?.email ?? "",
            address: initialData?.address ?? "",
            notes: initialData?.notes ?? "",
        },
    });

    async function onSubmit(data: CustomerFormInput) {
        try {
            if (isEditMode && initialData) {
                await updateCustomer({ customerId: initialData.id, data });
            } else {
                await createCustomer(data);
            }
            router.push(`/stores/${storeSlug}/customers`);
        } catch (error) {
            if (error instanceof Error && error.cause) {
                const fieldErrors = error.cause as Record<
                    string,
                    string[] | undefined
                >;
                for (const [field, messages] of Object.entries(fieldErrors)) {
                    if (messages?.[0]) {
                        setError(field as keyof CustomerFormInput, {
                            message: messages[0],
                        });
                    }
                }
            }
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Nama Pelanggan */}
            <div className="space-y-1.5">
                <Label htmlFor="name">
                    Nama Pelanggan <span className="text-red-500">*</span>
                </Label>
                <div className="relative flex items-center">
                    <Input
                        id="name"
                        placeholder="Contoh: Budi Santoso"
                        disabled={isSubmitting}
                        className="pr-10 focus-visible:ring-teal-500"
                        {...register("name")}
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
                    <p className="mt-1 text-xs font-medium text-red-500">
                        {errors.name.message}
                    </p>
                )}
            </div>

            {/* Nomor Telepon & Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label htmlFor="phone">Nomor Telepon</Label>
                    <div className="relative flex items-center">
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="Contoh: 081234567890"
                            disabled={isSubmitting}
                            className="pr-10 focus-visible:ring-teal-500"
                            {...register("phone")}
                        />
                        <div className="absolute right-2">
                            <VoiceMicButton
                                fieldName="phone"
                                fieldType="text"
                                setValue={setValue}
                                storeSlug={storeSlug}
                            />
                        </div>
                    </div>
                    {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                            {errors.phone.message}
                        </p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative flex items-center">
                        <Input
                            id="email"
                            type="email"
                            placeholder="Contoh: budi@email.com"
                            disabled={isSubmitting}
                            className="pr-10 focus-visible:ring-teal-500"
                            {...register("email")}
                        />
                        <div className="absolute right-2">
                            <VoiceMicButton
                                fieldName="email"
                                fieldType="text"
                                setValue={setValue}
                                storeSlug={storeSlug}
                            />
                        </div>
                    </div>
                    {errors.email && (
                        <p className="mt-1 text-xs font-medium text-red-500">
                            {errors.email.message}
                        </p>
                    )}
                </div>
            </div>

            {/* Alamat */}
            <div className="space-y-1.5">
                <Label htmlFor="address">Alamat</Label>
                <div className="relative">
                    <Textarea
                        id="address"
                        placeholder="Alamat lengkap (opsional, min. 10 karakter)"
                        rows={3}
                        disabled={isSubmitting}
                        className="resize-none pr-10 focus-visible:ring-teal-500"
                        {...register("address")}
                    />
                    <div className="absolute right-2 top-2">
                        <VoiceMicButton
                            fieldName="address"
                            fieldType="text"
                            setValue={setValue}
                            storeSlug={storeSlug}
                        />
                    </div>
                </div>
                {errors.address && (
                    <p className="mt-1 text-xs font-medium text-red-500">
                        {errors.address.message}
                    </p>
                )}
            </div>

            {/* Catatan */}
            <div className="space-y-1.5">
                <Label htmlFor="notes">Catatan</Label>
                <div className="relative">
                    <Textarea
                        id="notes"
                        placeholder="Catatan khusus (misal: langganan, preferensi)"
                        rows={2}
                        disabled={isSubmitting}
                        className="resize-none pr-10 focus-visible:ring-teal-500"
                        {...register("notes")}
                    />
                    <div className="absolute right-2 top-2">
                        <VoiceMicButton
                            fieldName="notes"
                            fieldType="text"
                            setValue={setValue}
                            storeSlug={storeSlug}
                        />
                    </div>
                </div>
                {errors.notes && (
                    <p className="mt-1 text-xs font-medium text-red-500">
                        {errors.notes.message}
                    </p>
                )}
            </div>

            {/* Tombol Aksi */}
            <div className="flex justify-end gap-2 pt-2">
                {/* <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => router.back()}
                >
                    Batal
                </Button> */}
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white h-11 rounded-xl font-medium transition shadow-sm"
                >
                    {isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {isEditMode ? "Simpan perubahan" : "Simpan Pelanggan"}
                </Button>
            </div>
        </form>
    );
}
