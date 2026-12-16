import { z } from "zod";

const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;

export const reportPresetSchema = z.enum([
    "today",
    "7d",
    "30d",
    "this_month",
    "custom",
]);

export const reportDateRangeSchema = z
    .object({
        preset: reportPresetSchema,
        from: z
            .string()
            .regex(dateOnlyRegex, "Format tanggal mulai harus YYYY-MM-DD"),
        to: z
            .string()
            .regex(dateOnlyRegex, "Format tanggal akhir harus YYYY-MM-DD"),
    })
    .refine((data) => data.from <= data.to, {
        message: "Tanggal mulai tidak boleh lebih dari tanggal akhir",
        path: ["to"],
    });

export type ReportDateRangeInput = z.infer<typeof reportDateRangeSchema>;

export const cashierReportInputSchema = z.object({
    dateRange: z.object({
        preset: z.enum(["today", "7d", "30d", "this_month", "custom"]),
        from: z
            .string()
            .regex(dateOnlyRegex, "Format tanggal harus YYYY-MM-DD"),
        to: z.string().regex(dateOnlyRegex, "Format tanggal harus YYYY-MM-DD"),
    }),
});

export type CashierReportInput = z.infer<typeof cashierReportInputSchema>;
