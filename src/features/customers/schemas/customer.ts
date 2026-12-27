import z from "zod";

export const customerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "Nama minimal 3 karakter")
        .max(100, "Nama maksimal 100 karakter"),
    phone: z
        .string()
        .trim()
        .max(16, "Nomor telepon maksimal 16 karakter")
        .regex(/^[0-9+\-\s()]+$/, "Format nomor tidak valid")
        .optional()
        .or(z.literal("")), //Jika nilainya undefined atau "", lewati validasi dan anggap sah.
    email: z
        .string()
        .trim()
        .email()
        .max(100, "Email maksimal 100 karakter")
        .optional()
        .or(z.literal("")),
    address: z
        .string()
        .trim()
        .min(10, "Alamat minimal 10 karakter")
        .max(1000, "Alamat maksimal 1000 karakter")
        .optional()
        .or(z.literal("")),
    notes: z
        .string()
        .trim()
        .max(1000, "Catatan maksimal 1000 karakter")
        .optional()
        .or(z.literal("")),
});

export const createCustomerSchema = customerSchema;
export const updateCustomerSchema = customerSchema;

export type CustomerFormInput = z.input<typeof createCustomerSchema>;
export type CustomerFormValues = z.infer<typeof createCustomerSchema>;
