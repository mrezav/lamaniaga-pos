"use client";

import { useEffect, useState } from "react";
import type { UseFormSetValue } from "react-hook-form";
import { useToastStore } from "@/state/useToastStore";
import type { CreateStoreSchemaType } from "../schemas/store-schema";
import { generateUniqueSlugAction } from "../actions/create-store";

interface UseGenerateStoreSlugParams {
    name: string;
    setValue: UseFormSetValue<CreateStoreSchemaType>;
}

export function useGenerateStoreSlug({
    name,
    setValue,
}: UseGenerateStoreSlugParams) {
    const { showToast } = useToastStore();
    const [isCheckingSlug, setIsCheckingSlug] = useState(false);

    useEffect(() => {
        if (!name || name.trim().length < 3) {
            setValue("slug", "");
            return;
        }

        const handler = setTimeout(async () => {
            setIsCheckingSlug(true);
            try {
                const result = await generateUniqueSlugAction(name);

                if (!result.success) {
                    throw new Error(result.error);
                }

                setValue("slug", result.slug, { shouldValidate: true });
            } catch (error: unknown) {
                setValue("slug", "", { shouldValidate: true });
                showToast(
                    error instanceof Error
                        ? error.message
                        : "Terjadi kesalahan saat memproses slug di server",
                    "error",
                );
            } finally {
                setIsCheckingSlug(false);
            }
        }, 500);

        return () => clearTimeout(handler);
    }, [name, setValue, showToast]);

    return { isCheckingSlug };
}
