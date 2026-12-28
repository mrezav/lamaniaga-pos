"use server";

import { verifyAuth } from "@/lib/auth";
import { getStoreBySlug } from "@/lib/store";
import { checkPermission } from "@/lib/permission";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE, UserAction } from "@/types";
import { getErrorMessage } from "@/utils";
import { updateStoreMediaUrl } from "../repositories/update-store-media";
import { deleteFileBulk, uploadFile } from "@/lib/storage";

export type UploadStoreMediaResult =
    | { success: true; data: string }
    | { success: false; error: string };

export async function uploadStoreMediaAction(
    storeSlug: string,
    formData: FormData,
): Promise<UploadStoreMediaResult> {
    try {
        await verifyAuth();

        const store = await getStoreBySlug(storeSlug);

        const { userId } = await checkPermission(
            store.id,
            "store",
            UserAction.EDIT,
        );

        const file = formData.get("file");
        const mediaType = formData.get("type");

        if (mediaType !== "logo" && mediaType !== "banner") {
            throw new Error("Tipe media tidak valid.");
        }

        if (!(file instanceof File) || file.size === 0) {
            throw new Error("File gambar tidak ditemukan.");
        }

        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            throw new Error("Format gambar harus JPG, PNG, atau WebP.");
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new Error("Ukuran gambar maksimal 2 MB.");
        }

        const previousUrl =
            mediaType === "logo" ? store.logoUrl : store.bannerUrl;

        const newUrl = await uploadFile({
            file: file,
            folderPath: `stores/${storeSlug}/profile`,
            filePrefix: mediaType,
        });

        if (!newUrl) {
            throw new Error("Gagal mendapatkan URL gambar setelah upload.");
        }

        await updateStoreMediaUrl(userId, store.id, mediaType, newUrl);

        if (previousUrl && previousUrl !== newUrl) {
            await deleteFileBulk([previousUrl]).catch((err) => {
                console.error(
                    "[uploadStoreMediaAction] Gagal menghapus file lama:",
                    err,
                );
            });
        }

        return {
            success: true,
            data: newUrl,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
