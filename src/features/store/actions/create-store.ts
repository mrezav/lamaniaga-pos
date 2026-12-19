"use server";

import { verifyAuth } from "@/lib/auth";
import { generateJoinStoreCode, getErrorMessage } from "@/utils";
import { createStoreSchema } from "../schemas/store-schema";
import {
    createStoreRepository,
    isSlugExistsRepository,
} from "../repositories/create-store";
import { deleteFileBulk, uploadFile } from "@/lib/storage";
import { generateJoinCodeAction } from "./generate-code";

export type GenerateSlugActionResult =
    | { success: true; slug: string }
    | { success: false; error: string };

export type CreateStoreActionResult =
    | { success: true; data: { slug: string } }
    | { success: false; error: string };

/**
 * Helper internal untuk mengubah nama toko menjadi base slug yang aman
 */
function slugifyName(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

export async function generateUniqueSlugAction(
    name: string,
): Promise<GenerateSlugActionResult> {
    try {
        await verifyAuth();

        const baseSlug = slugifyName(name);
        if (baseSlug.length < 3) {
            throw new Error("Nama toko minimal menghasilkan 3 karakter slug.");
        }

        let candidateSlug = baseSlug;
        let counter = 2;

        while (await isSlugExistsRepository(candidateSlug)) {
            candidateSlug = `${baseSlug}-${counter}`;
            counter++;
        }

        return {
            success: true,
            slug: candidateSlug,
        };
    } catch (error: unknown) {
        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}

export async function createStoreAction(
    formData: FormData,
): Promise<CreateStoreActionResult> {
    const uploadedUrls: string[] = [];

    try {
        const user = await verifyAuth();

        const rawLogo = formData.get("logo");
        const rawBanner = formData.get("banner");

        const parsed = createStoreSchema.safeParse({
            name: formData.get("name"),
            slug: formData.get("slug"),
            timezone: formData.get("timezone"),
            currencyCode: formData.get("currencyCode"),
            address: formData.get("address") || undefined,
            phoneNumber: formData.get("phoneNumber") || undefined,
            logo:
                rawLogo instanceof File && rawLogo.size > 0
                    ? rawLogo
                    : undefined,
            banner:
                rawBanner instanceof File && rawBanner.size > 0
                    ? rawBanner
                    : undefined,
        });

        if (!parsed.success) {
            throw new Error(
                parsed.error.issues[0]?.message ?? "Data toko tidak valid.",
            );
        }

        const {
            name,
            slug,
            timezone,
            currencyCode,
            address,
            phoneNumber,
            logo,
            banner,
        } = parsed.data;

        // Pastikan ulang keunikan slug tepat sebelum upload & insert DB
        const slugTaken = await isSlugExistsRepository(slug);
        if (slugTaken) {
            throw new Error("Slug sudah digunakan. Silakan ubah nama toko.");
        }

        let logoUrl: string | undefined;
        let bannerUrl: string | undefined;

        // Upload ke public-assets/{slug}/profile/profile-{timestamp}.{ext}
        if (logo instanceof File) {
            const uploadedLogo = await uploadFile({
                file: logo,
                folderPath: `stores/${slug}/profile`,
                filePrefix: "logo",
            });
            if (uploadedLogo) {
                logoUrl = uploadedLogo;
                uploadedUrls.push(uploadedLogo);
            }
        }

        if (banner instanceof File) {
            const uploadedBanner = await uploadFile({
                file: banner,
                folderPath: `stores/${slug}/profile`,
                filePrefix: "banner",
            });
            if (uploadedBanner) {
                bannerUrl = uploadedBanner;
                uploadedUrls.push(uploadedBanner);
            }
        }

        const joinCode = await generateJoinStoreCode();

        const createdStore = await createStoreRepository({
            userId: user.id,
            name,
            slug,
            timezone,
            currencyCode,
            address,
            phoneNumber,
            logoUrl,
            bannerUrl,
            joinCode,
        });

        return {
            success: true,
            data: {
                slug: createdStore.slug,
            },
        };
    } catch (error: unknown) {
        // Rollback file di Supabase Storage jika terjadi error di tengah jalan
        if (uploadedUrls.length > 0) {
            await deleteFileBulk(uploadedUrls).catch((err) => {
                console.error(
                    "[createStoreAction] Gagal rollback file storage:",
                    err,
                );
            });
        }

        return {
            success: false,
            error: getErrorMessage(error),
        };
    }
}
