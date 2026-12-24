// src/features/store/hooks/use-upload-store-media.ts
"use client";

import { useMutation } from "@tanstack/react-query";
import { uploadStoreMediaAction } from "../actions/upload-store-media";

interface UploadMediaVariables {
    file: File;
    type: "logo" | "banner";
}

export function useUploadStoreMedia(storeSlug: string) {
    return useMutation({
        mutationFn: async ({
            file,
            type,
        }: UploadMediaVariables): Promise<string> => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("type", type);

            const result = await uploadStoreMediaAction(storeSlug, formData);

            if (!result.success) {
                throw new Error(result.error);
            }

            return result.data;
        },
    });
}
