export interface getCustomersParams {
    storeSlug: string;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt";
    sortOrder?: "asc" | "desc";
}

export interface findCustomersParams {
    storeId: string;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt";
    sortOrder?: "asc" | "desc";
}

export type createCustomerPayload = {
    storeSlug: string;
    input: {
        name: string;
        phone: string;
        email: string;
        address?: string;
        notes?: string;
    };
};
