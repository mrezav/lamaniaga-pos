import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { generateJoinCodeAction } from "../actions/generate-code";

export const useGenerateJoinCodeMutations = (storeSlug: string) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            const result = await generateJoinCodeAction(storeSlug);
            if (!result.success) {
                throw new Error(result.error);
            }
            return result;
        },
        onSuccess: () => {
            toast.success("Kode toko berhasil dibuat!");
            queryClient.invalidateQueries({
                queryKey: ["join-code", storeSlug],
            });
        },
        onError: (error) => toast.error(error.message),
    });
};
