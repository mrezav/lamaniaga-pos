"use client";

import { create } from "zustand";
import { CartItem } from "../types";
import { toast } from "sonner";
import {
    calculateTotals,
    CalculateTotalsInput,
    CalculateTotalsResult,
} from "@/utils/calculation";

export interface SelectedCustomer {
    id: string | null;
    name: string | null;
    phone: string | null;
}

// Omit subTotal & discountPercent karena keduanya sudah diambil otomatis dari state store
export type CartTotalsOptions = Omit<
    CalculateTotalsInput,
    "subTotal" | "discountPercent"
>;

interface CartState {
    cart: CartItem[];
    isSheetOpen: boolean;
    setSheetOpen: (open: boolean) => void;
    // Atur diskon manual
    discountPercent: number;
    setDiscountPercent: (percent: number) => void;
    // Ubah harga produk
    setCustomPrice: (id: string, newPrice: number) => void;

    selectedCustomer: SelectedCustomer | null;
    setSelectedCustomer: (customer: SelectedCustomer | null) => void;

    addToCart: (product: Omit<CartItem, "quantity">) => void;
    removeFromCart: (id: string) => void;
    updateQuantity: (
        id: string,
        action: "increment" | "decrement" | number | "",
    ) => void;
    clearCart: () => void;

    getTotals: (options?: CartTotalsOptions) => CalculateTotalsResult;
}

export const useCartStore = create<CartState>((set, get) => ({
    cart: [],
    isSheetOpen: false,
    setSheetOpen: (open: boolean) => set({ isSheetOpen: open }),
    discountPercent: 0,
    setDiscountPercent: (percent: number) => set({ discountPercent: percent }),

    selectedCustomer: null,
    setSelectedCustomer: (customer) => set({ selectedCustomer: customer }),

    setCustomPrice: (id: string, newPrice: number) => {
        set((state) => ({
            cart: state.cart.map((item) => {
                if (item.id !== id) return item;
                const baseOriginalPrice = item.originalPrice ?? item.price;
                const safePrice = Math.max(0, newPrice);

                return {
                    ...item,
                    originalPrice: baseOriginalPrice,
                    price: safePrice,
                    isCustomPrice: safePrice !== baseOriginalPrice,
                };
            }),
        }));
    },

    addToCart: (product) => {
        set((state) => {
            const existingItem = state.cart.find(
                (item) => item.id === product.id,
            );

            if (existingItem) {
                if (existingItem.quantity >= product.stock) return state;

                return {
                    cart: state.cart.map((item) =>
                        item.id === product.id
                            ? { ...item, quantity: item.quantity + 1 }
                            : item,
                    ),
                };
            }

            toast.success(`${product.name} berhasil ditambahkan ke keranjang`);

            return {
                cart: [
                    ...state.cart,
                    {
                        ...product,
                        isCustomPrice: false,
                        originalPrice: product.price,
                        quantity: 1,
                    },
                ],
            };
        });
    },

    removeFromCart: (id) => {
        set((state) => {
            const updatedCart = state.cart.filter((item) => item.id !== id);
            return {
                cart: updatedCart,
                discountPercent:
                    updatedCart.length === 0 ? 0 : state.discountPercent,
            };
        });
    },

    updateQuantity: (id, action) => {
        set((state) => ({
            cart: state.cart.map((item) => {
                if (item.id !== id) return item;

                let newQuantity = item.quantity;

                if (action === "increment") newQuantity += 1;
                if (action === "decrement") newQuantity -= 1;
                if (typeof action === "number") newQuantity = action;

                if (action === "" || action === 0) {
                    return { ...item, quantity: 0 };
                }

                if (newQuantity > item.stock) newQuantity = item.stock;
                if (newQuantity < 1) newQuantity = 1;

                return { ...item, quantity: newQuantity };
            }),
        }));
    },

    clearCart: () =>
        set({ cart: [], discountPercent: 0, selectedCustomer: null }),

    getTotals: (options) => {
        const { cart, discountPercent } = get();
        const subTotal = cart.reduce(
            (acc, item) => acc + item.price * item.quantity,
            0,
        );

        return calculateTotals({
            subTotal,
            discountPercent,
            ...options,
        });
    },
}));
