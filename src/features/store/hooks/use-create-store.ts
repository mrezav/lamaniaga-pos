"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useToastStore } from "@/state/useToastStore";
import type { CreateStoreSchemaType } from "../schemas/store-schema";
import { createStoreAction } from "../actions/create-store";

export function useCreateStore() {
    const router = useRouter();
    const { showToast } = useToastStore();

    return useMutation({
        mutationFn: async (
            values: CreateStoreSchemaType,
        ): Promise<{ slug: string }> => {
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("slug", values.slug);
            formData.append("timezone", values.timezone);
            formData.append("currencyCode", values.currencyCode);

            if (values.address) {
                formData.append("address", values.address);
            }
            if (values.phoneNumber) {
                formData.append("phoneNumber", values.phoneNumber);
            }
            if (values.logo instanceof File) {
                formData.append("logo", values.logo);
            }
            if (values.banner instanceof File) {
                formData.append("banner", values.banner);
            }

            const result = await createStoreAction(formData);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result.data;
        },
        onSuccess: (data) => {
            showToast(
                "Toko berhasil dibuat! Mengalihkan ke dashboard toko...",
                "success",
            );
            router.push(`/stores/${data.slug}/dashboard`);
            router.refresh();
        },
        onError: (error: unknown) => {
            showToast(
                error instanceof Error
                    ? error.message
                    : "Gagal membuat toko. Silakan coba kembali.",
                "error",
            );
        },
    });
}
