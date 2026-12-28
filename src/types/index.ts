export const PERMISSIONS = {
    category: {
        create: ["owner", "manager", "cashier"],
        edit: ["owner", "manager", "cashier"],
        delete: ["owner"],
        view: ["owner", "manager", "cashier"],
    },
    "join-code": {
        create: ["owner", "manager"],
        edit: [],
        delete: [],
        view: ["owner", "manager", "cashier"],
    },
    membership: {
        create: ["owner", "manager"],
        edit: ["owner", "manager"],
        delete: ["owner", "manager"],
        view: ["owner", "manager", "cashier"],
    },
    product: {
        create: ["owner", "manager", "cashier"],
        edit: ["owner", "manager"],
        delete: ["owner"],
        view: ["owner", "manager", "cashier"],
    },
    store: {
        create: ["owner", "manager"],
        edit: ["owner", "manager"],
        delete: ["owner", "manager"],
        view: ["owner", "manager", "cashier"],
    },
    report: {
        create: ["owner", "manager"],
        edit: ["owner", "manager"],
        delete: ["owner", "manager"],
        view: ["owner", "manager", "cashier"],
    },
    transaction: {
        create: ["owner", "manager", "cashier"],
        edit: ["owner", "manager", "cashier"],
        delete: ["owner", "manager"],
        view: ["owner", "manager", "cashier"],
    },
    setting: {
        create: ["owner", "manager", "cashier"],
        edit: ["owner", "manager", "cashier"],
        delete: ["owner", "manager"],
        view: ["owner", "manager", "cashier"],
    },
    customer: {
        create: ["owner", "manager", "cashier"],
        edit: ["owner", "manager"],
        delete: ["owner", "manager"],
        view: ["owner", "manager", "cashier"],
    },
    // Anda bisa menambahkan resource lain (seperti 'product' atau 'supplier') di sini nanti
} as const;

export const UserAction = {
    CREATE: "create",
    EDIT: "edit",
    DELETE: "delete",
    VIEW: "view",
} as const;
export type UserAction = (typeof UserAction)[keyof typeof UserAction];
// Ambil value dengan cara UserAction.CREATE

export interface Pagination {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
}

export const TIMEZONE_OPTIONS = [
    {
        value: "Asia/Jakarta",
        label: "WIB - Waktu Indonesia Barat (UTC+7)",
        locale: "id-ID",
        shortName: "WIB",
    },
    {
        value: "Asia/Makassar",
        label: "WITA - Waktu Indonesia Tengah (UTC+8)",
        locale: "id-ID",
        shortName: "WITA",
    },
    {
        value: "Asia/Jayapura",
        label: "WIT - Waktu Indonesia Timur (UTC+9)",
        locale: "id-ID",
        shortName: "WIT",
    },
    {
        value: "Asia/Singapore",
        label: "SGT - Singapura (UTC+8)",
        locale: "en-SG",
        shortName: "SGT",
    },
] as const;

export type StoreTimezone = (typeof TIMEZONE_OPTIONS)[number]["value"];
export const DEFAULT_TIMEZONE: StoreTimezone = "Asia/Jakarta";

export const CURRENCY_OPTIONS = [
    {
        value: "IDR",
        label: "IDR (Rp) - Rupiah Indonesia",
        symbol: "Rp",
        locale: "id-ID",
    },
    {
        value: "USD",
        label: "USD ($) - Dolar Amerika Serikat",
        symbol: "$",
        locale: "en-US",
    },
    {
        value: "SGD",
        label: "SGD (S$) - Dolar Singapura",
        symbol: "S$",
        locale: "en-SG",
    },
    {
        value: "MYR",
        label: "MYR (RM) - Ringgit Malaysia",
        symbol: "RM",
        locale: "ms-MY",
    },
] as const;

export type CurrencyCode = (typeof CURRENCY_OPTIONS)[number]["value"];
export const DEFAULT_CURRENCY: CurrencyCode = "IDR";

export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
