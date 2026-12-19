import { useMutation, useQueryClient } from "@tanstack/react-query";
import { StoreProfileTabInput } from "../schemas/store-settings";
import { updateStoreProfileAction } from "../actions/update-store-profile";
import { toast } from "sonner";
import { getStoreSettingsKey } from "./use-store-settings";

export const useStoreSettingsMutation = (storeSlug: string) => {
    const queryClient = useQueryClient();

    const invalidateSettings = async (slug = storeSlug) => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: getStoreSettingsKey(slug),
            }),
            queryClient.invalidateQueries({ queryKey: ["stores", slug] }),
        ]);
    };

    const profileMutation = useMutation({
        mutationFn: async (input: StoreProfileTabInput) => {
            const response = await updateStoreProfileAction(storeSlug, input);
            if (!response.success && response.error) {
                throw new Error(response.error);
            }
            return response;
        },
        onSuccess: async (response) => {
            if (!response.success) return;

            toast.success("Profil toko berhasil diperbarui!");
            await invalidateSettings();
        },
        onError: async (error: Error) => toast.error(error.message),
    });

    return {
        updateProfile: profileMutation.mutateAsync,
        isUpdatingProfile: profileMutation.isPending,
    };
};
