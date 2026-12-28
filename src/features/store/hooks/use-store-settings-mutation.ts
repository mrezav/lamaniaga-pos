import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    StoreInvoiceTaxTabInput,
    StoreProfileTabInput,
    StoreRulesTabInput,
} from "../schemas/store-settings";
import { updateStoreProfileAction } from "../actions/update-store-profile";
import { toast } from "sonner";
import { getStoreSettingsKey } from "./use-store-settings";
import { UpdateStoreInvoiceTaxAction } from "../actions/update-store-invoice-tax";
import { updateStoreRulesAction } from "../actions/update-store-rules";

export const useStoreSettingsMutations = (storeSlug: string) => {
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

            // saat error validasi akan tetap masuk onSuccess
            if (!response.success && response.error) {
                throw new Error(response.error);
            }
            return response;
        },
        onSuccess: async (response) => {
            if (!response.success) return; // menghentikan proses saat terjadi error validasi

            toast.success("Profil toko berhasil diperbarui!");
            await invalidateSettings();
        },
        onError: async (error: Error) => toast.error(error.message),
    });

    const invoiceTaxMutation = useMutation({
        mutationFn: async (input: StoreInvoiceTaxTabInput) => {
            const response = await UpdateStoreInvoiceTaxAction(
                storeSlug,
                input,
            );
            // saat error validasi akan tetap masuk onSuccess
            if (!response.success && response.error) {
                throw new Error(response.error);
            }
            return response;
        },
        onSuccess: async (response) => {
            if (!response.success) return; // menghentikan proses saat terjadi error validasi

            toast.success("Pengaturan Pajak dan Invoice berhasil diperbarui!");
            await invalidateSettings();
        },
        onError: async (error: Error) => toast.error(error.message),
    });

    // Di dalam useStoreSettingsMutations(storeSlug: string)
    const rulesMutation = useMutation({
        mutationFn: async (input: StoreRulesTabInput) => {
            const response = await updateStoreRulesAction(storeSlug, input);
            // saat error validasi akan tetap masuk onSuccess
            if (!response.success && response.error) {
                throw new Error(response.error);
            }
            return response;
        },
        onSuccess: async (response) => {
            if (!response.success) return;
            toast.success("Aturan toko berhasil diperbarui!");
            await invalidateSettings();
        },
        onError: async (error: Error) => toast.error(error.message),
    });

    return {
        updateProfile: profileMutation.mutateAsync,
        isUpdatingProfile: profileMutation.isPending,

        updateInvoiceTax: invoiceTaxMutation.mutateAsync,
        isUpdatingInvoiceTax: invoiceTaxMutation.isPending,

        updateRules: rulesMutation.mutateAsync,
        isUpdatingRules: rulesMutation.isPending,
    };
};
