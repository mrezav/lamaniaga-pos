"use server";

import { db } from "@/db";
import { CheckoutRequest } from "@/features/cashier/types";
import { checkPermission } from "@/lib/permission";
import { getStoreBySlug } from "@/lib/store";
import { generateInvoiceId, getErrorMessage } from "@/utils";
import { UserAction } from "@/types";
import { verifyAndDeductStock } from "../repositories/verify-stock";
import { createCheckoutInvoice } from "../repositories/create-transaction";
import { PaymentMethod, PaymentStatus } from "@/db/schema";
import { findStoreSettingsByStoreId } from "@/features/store/repositories/find-store-settings";
import { calculateTotals, normalizeRate } from "@/utils/calculation";
import { mapToStoreSettings } from "@/features/store/repositories/map-to-store-settings";
import { verifyAuth } from "@/lib/auth";
import { findCustomerByIdAndStoreId } from "@/features/customers/repositories/find-one";

// TODO: SISTEM PAJAK DINAMIS
export async function checkoutAction(
    storeSlug: string,
    payload: CheckoutRequest,
) {
    try {
        verifyAuth();
        const store = await getStoreBySlug(storeSlug);
        const { userId } = await checkPermission(
            store.id,
            "transaction",
            UserAction.CREATE,
        );

        const settings = await findStoreSettingsByStoreId(store.id);
        const settingsData = mapToStoreSettings(store.id, settings);

        // Lakukan Get Data Customer
        const rawCustomerId = payload.customerId?.trim() || null;
        let customerId: string | null = null;
        let customerName: string | null = null;
        let customerPhone: string | null = null;
        if (rawCustomerId) {
            const customer = await findCustomerByIdAndStoreId(
                rawCustomerId,
                store.id,
            );

            if (!customer) {
                throw new Error("Data pelanggan tidak ditemukan");
            }

            customerId = customer.id;
            customerName = customer.name;
            customerPhone = customer.phone;

            // console.log("CHECK CUSTOMER:", {
            //     rawCustomerId,
            //     customerName,
            //     customerPhone,
            // });
        }

        const result = await db.transaction(async (tx) => {
            // STEP 1: Validasi harga, cek stok, dan POTONG STOK langsung (Hanya 1x Query Join)
            const stockProcess = await verifyAndDeductStock(tx, payload.cart);

            // STEP 2: Validasi apakah total belanja dari kasir sama dengan kalkulasi mutlak server
            // (Asumsi di sini tanpa diskon/pajak dahulu, sesuaikan dengan kebutuhanmu)
            if (stockProcess.subtotal !== payload.subTotal) {
                // Jika harga berubah tepat sebelum diklik, lempar error untuk memicu AUTOMATIC ROLLBACK stok
                throw new Error(
                    "Harga produk telah berubah. Silakan perbarui keranjang Anda.",
                );
            }

            const taxEnabled = settings?.taxEnabled ?? false;
            const taxRate = taxEnabled ? normalizeRate(settings?.taxRate) : 0;
            const serviceChargeEnabled =
                settings?.serviceChargeEnabled ?? false;
            const serviceChargeRate = serviceChargeEnabled
                ? normalizeRate(settings?.serviceChargeRate)
                : 0;

            // Hitung ulang total menggunakan helper yang sama dengan yang dipakai di sisi client
            const serverTotals = calculateTotals({
                subTotal: stockProcess.subtotal,
                discountPercent: payload.discountPercent,
                allowManualDiscount: settingsData.allowManualDiscount,
                maxDiscountPercent: settingsData.maxDiscountPercent,
                taxEnabled: taxEnabled,
                taxRate: taxRate,
                serviceChargeEnabled: serviceChargeEnabled,
                serviceChargeRate: serviceChargeRate,
                roundingMode: settingsData.roundingMode,
            });

            // Validasi sinkronisasi Client vs Server (mencegah transaksi dengan aturan lama/dimanipulasi)
            if (serverTotals.grandTotal !== payload.grandTotal) {
                throw new Error(
                    "Perhitungan total tidak sesuai dengan pengaturan toko terbaru. Silakan muat ulang halaman.",
                );
            }

            let paymentStatus = PaymentStatus.PAID as PaymentStatus;
            if (payload.isInstallment && payload.cashAmount > 0) {
                paymentStatus = PaymentStatus.PARTIAL;
            } else if (payload.isInstallment && payload.cashAmount <= 0) {
                paymentStatus = PaymentStatus.UNPAID;
            }

            const invGenerated = generateInvoiceId();

            // STEP 3: Masukkan data invoice ke 3 tabel menggunakan data matang dari `stockProcess`
            const invoice = await createCheckoutInvoice(
                {
                    storeId: store.id,
                    userId: userId,
                    invoiceNumber: invGenerated,
                    subtotal: serverTotals.subTotal,
                    discountPercent: serverTotals.effectiveDiscountPercent,
                    discount: serverTotals.discountAmount,
                    serviceChargeRate: serviceChargeRate,
                    serviceCharge: serverTotals.serviceChargeAmount,
                    taxRate: taxRate,
                    tax: serverTotals.taxAmount,
                    rounding: serverTotals.roundingAmount,
                    totalAmount: serverTotals.grandTotal, // Total tagihan
                    paymentStatus: paymentStatus,
                    isInstallment: payload.isInstallment,
                    cashierName: payload.cashierName,
                    customerId: customerId,
                    customerName: customerName,
                    customerPhone: customerPhone,
                    paymentMethod: payload.paymentMethod as PaymentMethod,
                    note: payload.note,
                    amountPaid: payload.cashAmount,
                    items: stockProcess.items, // <-- Menggunakan data hasil join di repository stock
                },
                tx,
            ); // <-- Mengoper TX yang sama

            return invoice;
        });

        // Jika sampai di sini, COMMIT otomatis terjadi di semua file repository
        return { success: true, data: result };
    } catch (error: unknown) {
        return { success: false, error: getErrorMessage(error) };
    }
}
