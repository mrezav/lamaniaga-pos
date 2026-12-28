"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CustomerFormInput } from "../schemas/customer";
import { toast } from "sonner";
import { createCustomerAction } from "../actions/create";
import { deleteCustomerAction } from "../actions/delete";
import { updateCustomerAction } from "../actions/update";

interface UpdateCustomerVariable {
    customerId: string;
    data: CustomerFormInput;
}

export const useCustomerMutations = (storeSlug: string) => {
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: async (input: CustomerFormInput) => {
            const result = await createCustomerAction(storeSlug, input);
            if (!result.success) {
                throw new Error(result.error, {
                    cause: result.validationErrors,
                });
            }
            return result;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["customers", storeSlug],
            });
            toast.success("Pelanggan baru berhasil dibuat");
        },
        onError: (error: Error) => toast.error(error.message),
    });

    const updateMutation = useMutation({
        mutationFn: async ({ customerId, data }: UpdateCustomerVariable) => {
            const result = await updateCustomerAction(
                storeSlug,
                customerId,
                data,
            );
            if (!result.success) {
                throw new Error(result.error, {
                    cause: result.validationErrors,
                });
            }
            return result;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["customers", storeSlug],
            });
            toast.success("Data Pelanggan berhasil diubah");
        },
        onError: (error: Error) => toast.error(error.message),
    });

    const deleteMutation = useMutation({
        mutationFn: async (customerId: string) => {
            const result = await deleteCustomerAction(storeSlug, customerId);
            if (!result.success) {
                throw new Error(result.error);
            }
        },
        onSuccess: () => {
            toast.success("Data berhasil dihapus");
            queryClient.invalidateQueries({
                queryKey: ["customers", storeSlug],
            });
        },
        onError: (error: Error) => toast.error(error.message),
    });

    return {
        createCustomer: createMutation.mutateAsync,
        isCreatingCustomer: createMutation.isPending,
        updateCustomer: updateMutation.mutateAsync,
        isUpdatingCustomer: createMutation.isPending,
        deleteCustomer: deleteMutation.mutateAsync,
        isDeletingCustomer: deleteMutation.isPending,
    };
};
