import { db } from "@/db";
import { StoreSettings } from "../types/store-settings";
import { storeSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { mapToStoreSettings } from "./map-to-store-settings";
import { StoreInvoiceTaxTabInput } from "../schemas/store-settings";

export type DBTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// export async function findStoreSettingsByStoreId(
//     storeId: string,
//     tx?: DBTransaction,
// ): Promise<StoreSettings> {
//     const client = tx || db;
//     const row = await client.query.storeSettings.findFirst({
//         where: eq(storeSettings.storeId, storeId),
//     });

//     return mapToStoreSettings(storeId, row);
// }

export async function upsertStoreInvoiceTax(
    userId: string,
    storeId: string,
    data: StoreInvoiceTaxTabInput,
    tx?: DBTransaction,
): Promise<StoreSettings> {
    const client = tx || db;
    const values = {
        taxEnabled: data.taxEnabled,
        taxname: data.taxName,
        taxRate: data.taxRate.toFixed(2),
        taxInclusive: data.taxInclusive,
        serviceChargeEnabled: data.serviceChargeEnabled,
        serviceChargeRate: data.serviceChargeRate.toFixed(2),
        roundingMode: data.roundingMode,
        invoicePrefix: data.invoicePrefix,
        invoiceResetPeriod: data.invoiceResetPeriod,
        invoicePaddingDigits: data.invoicePaddingDigits,
        receiptHeader: data.receiptHeader || null,
        receiptFooter: data.receiptFooter,
        autoPrintReceipt: data.autoPrintReceipt,
        modifiedBy: userId,
    };

    const [upserted] = await client
        .insert(storeSettings)
        .values({ storeId: storeId, ...values })
        .onConflictDoUpdate({ target: storeSettings.storeId, set: values })
        .returning();

    return mapToStoreSettings(storeId, upserted);
}
