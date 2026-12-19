"use server";

import { revalidatePath } from "next/cache";

export type UpdateStoreSettingsResult =
    | { ok: true; data: StoreSettingsBundle; fieldErrors?: undefined }
    | {
          ok: false;
          error: string;
          fieldErrors?: Record<string, string[]>;
      };

export async function updateStoreSettingsAction(
    rawInput: unknown,
): Promise<UpdateStoreSettingsResult> {
    const parsed = updateStoreSettingsBundleSchema.safeParse(rawInput);
    if (!parsed.success) {
        return {
            ok: false,
            error: "Input pengaturan toko tidak valid.",
            fieldErrors: parsed.error.flatten().fieldErrors,
        };
    }

    const { store: storeInput, settings: settingsInput } = parsed.data;

    try {
        const existingStore = await getStoreById(storeInput.id);
        if (!existingStore) {
            return { ok: false, error: "Toko tidak ditemukan." };
        }

        await checkPermission(existingStore.id, "store", UserAction.EDIT);

        const { storeUpdate, settingsUpsert } = mapBundleToDbPayloads(
            parsed.data,
        );

        await updateStoreById(existingStore.id, storeUpdate);
        const savedSettings = await upsertStoreSettingsByStoreId({
            ...settingsUpsert,
            storeId: existingStore.id,
        });

        const updatedStore = {
            ...existingStore,
            ...storeUpdate,
        };

        const bundle = mapToStoreSettingsBundle(updatedStore, savedSettings);

        revalidatePath(`/stores/${existingStore.slug}/settings`);

        return { ok: true, data: bundle };
    } catch (error) {
        return {
            ok: false,
            error:
                error instanceof Error
                    ? error.message
                    : "Gagal menyimpan pengaturan toko.",
        };
    }
}
