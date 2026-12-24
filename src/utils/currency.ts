import { CURRENCY_OPTIONS, DEFAULT_CURRENCY } from "@/types";

// export function formatCurrency(amount: string, local: string) {
//     return Number(amount).toLocaleString(local);
// }

export function formatCurrency(
    amount: number | string | null | undefined,
    currencyCode?: string | null,
): string {
    const numericAmount =
        typeof amount === "string" ? parseFloat(amount) : (amount ?? 0);
    const safeAmount = Number.isNaN(numericAmount) ? 0 : numericAmount;

    // Pastikan kode yang dipakai benar-benar ada di CURRENCY_OPTIONS
    const validOption = CURRENCY_OPTIONS.find(
        (item) => item.value === currencyCode,
    );
    const code = validOption?.value ?? DEFAULT_CURRENCY;
    const locale = validOption?.locale ?? getCurrencyLocale(DEFAULT_CURRENCY);

    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(safeAmount);
}

export const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(num);
};

export type CurrencyLocale = (typeof CURRENCY_OPTIONS)[number]["locale"];

export function getCurrencyLocale(currency?: string | null): CurrencyLocale {
    const option = CURRENCY_OPTIONS.find((item) => item.value === currency);
    return option?.locale ?? "id-ID";
}
