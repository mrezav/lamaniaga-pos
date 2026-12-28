export interface CheckoutRequest {
    cashierName: string;
    customerId: string | null;
    cart: CartItem[];
    isInstallment: boolean;
    paymentMethod: string;
    note: string | null;
    subTotal: number;
    discountPercent: number;
    discountAmount: number;
    serviceChargeAmount: number;
    taxAmount: number;
    roundingAmount: number;
    grandTotal: number;
    cashAmount: number; // uang masuk saat checkout
}

// Definisi Tipe Data Produk dari Database/Katalog
export interface CartItem {
    id: string;
    productId: string;
    name: string;
    sku: string;
    isCustomPrice: boolean;
    originalPrice: number;
    price: number;
    quantity: number;
    stock: number;
}
