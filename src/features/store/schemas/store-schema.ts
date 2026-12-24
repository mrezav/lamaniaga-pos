import {
    ALLOWED_MIME_TYPES,
    CURRENCY_OPTIONS,
    CurrencyCode,
    MAX_FILE_SIZE,
    StoreTimezone,
    TIMEZONE_OPTIONS,
} from "@/types";
import { z } from "zod";

export const createStoreSchema = z.object({
    name: z
        .string()
        .min(3, "Nama toko minimal 3 karakter")
        .max(100, "Nama toko maksimal 100 karakter"),
    slug: z
        .string()
        .min(3, "Slug minimal 3 karakter")
        .max(100, "Slug maksimal 100 karakter")
        .regex(
            /^[a-z0-9-]+$/,
            "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung",
        ),
    address: z
        .string()
        .max(500, "Alamat maksimal 500 karakter")
        .optional()
        .or(z.literal("")),
    phoneNumber: z
        .string()
        .max(20, "Nomor telepon maksimal 20 karakter")
        .refine(
            (val) => !val || /^[0-9+\s-]+$/.test(val),
            "Nomor telepon tidak valid",
        )
        .optional()
        .or(z.literal("")),
    timezone: z.enum(
        TIMEZONE_OPTIONS.map((t) => t.value) as [
            StoreTimezone,
            ...StoreTimezone[],
        ],
    ),
    currencyCode: z.enum(
        CURRENCY_OPTIONS.map((c) => c.value) as [
            CurrencyCode,
            ...CurrencyCode[],
        ],
    ),
    logo: z
        .any()
        .refine(
            (file) =>
                !file || (file instanceof File && file.size <= MAX_FILE_SIZE),
            "Ukuran logo maksimal 2MB.",
        )
        .refine(
            (file) =>
                !file ||
                (file instanceof File &&
                    ALLOWED_MIME_TYPES.includes(file.type)),
            "Format logo harus JPEG, PNG, WEBP.",
        )
        .optional(),
    banner: z
        .any()
        .refine(
            (file) =>
                !file || (file instanceof File && file.size <= MAX_FILE_SIZE),
            "Ukuran banner maksimal 2MB.",
        )
        .refine(
            (file) =>
                !file ||
                (file instanceof File &&
                    ALLOWED_MIME_TYPES.includes(file.type)),
            "Format banner harus JPEG, PNG, WEBP.",
        )
        .optional(),
});

export type CreateStoreSchemaType = z.infer<typeof createStoreSchema>;
export const createStorePayloadSchema = z.object({
    name: createStoreSchema.shape.name,
    slug: createStoreSchema.shape.slug,
    address: createStoreSchema.shape.address,
    phoneNumber: createStoreSchema.shape.phoneNumber,
    logoUrl: z.string().url().optional(),
    bannerUrl: z.string().url().optional(),
});

export type CreateStorePayloadType = z.infer<typeof createStorePayloadSchema>;
