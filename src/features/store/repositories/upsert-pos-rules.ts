// src/features/store/repositories/upsert-pos-rules.ts
import { db } from "@/db";
import { storeSettings } from "@/db/schema";
import { StoreRulesTabInput } from "../schemas/store-settings";

// Tipe parameter transaksi agar seragam dengan repository lainnya
type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function upsertStorePosRules(
    userId: string,
    storeId: string,
    input: StoreRulesTabInput,
    tx?: DbTransaction,
) {
    const client = tx || db;

    const payload = {
        allowNegativeStock: input.allowNegativeStock,
        lowStockThreshold: input.lowStockThreshold,
        allowManualDiscount: input.allowManualDiscount,
        // Konversi ke string jika kolom di Drizzle bertipe numeric/decimal
        maxDiscountPercent: String(input.maxDiscountPercent),
        allowCustomPrice: input.allowCustomPrice,
        requireCustomerForOrder: input.requireCustomerForOrder,
        allowVoidOrRefundByCashier: input.allowVoidOrRefundByCashier,
        modifiedBy: userId,
    };

    const [updated] = await client
        .insert(storeSettings)
        .values({
            storeId,
            ...payload,
        })
        .onConflictDoUpdate({
            target: storeSettings.storeId,
            set: payload,
        })
        .returning();

    return updated;
}
