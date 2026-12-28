import { db, db as defaultDb } from "@/db"; // Sesuaikan dengan inisialisasi drizzle kamu
import {
    transactions,
    transactionItems,
    transactionPayments,
    PaymentStatus,
    PaymentMethod,
} from "@/db/schema";

// 1. Definisikan Tipe Data Parameter Input agar Type-Safe
export interface CreateTransactionItemInput {
    productId: string;
    variantId: string;
    productName: string;
    productMerk?: string | null;
    variantSku?: string | null;
    price: number; // Diparsing dari numeric master ke integer rupiah
    originalPrice: number;
    isCustomPrice: boolean;
    quantity: number;
    subtotal: number;
}

export interface CreateTransactionInput {
    storeId: string;
    userId: string;
    invoiceNumber: string;
    subtotal: number;
    discountPercent?: number;
    discount?: number;
    serviceChargeRate?: number;
    serviceCharge?: number;
    taxRate?: number;
    tax?: number;
    rounding?: number;
    totalAmount: number;
    paymentStatus: PaymentStatus; // Sesuaikan enum PaymentStatusValues Anda
    isInstallment: boolean;
    dueDate?: string | null;
    cashierName: string;
    customerId?: string | null;
    customerName?: string | null;
    customerPhone?: string | null;
    paymentMethod: PaymentMethod;
    note?: string | null;
    amountPaid: number;
    items: CreateTransactionItemInput[];
}

export type DBTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Menyimpan seluruh data checkout (Transaction, Items, & Payment) ke Database secara Atomik.
 * Mendukung injection client `tx` (Drizzle Transaction) untuk orchestrator tingkat tinggi.
 */
export async function createCheckoutInvoice(
    input: CreateTransactionInput,
    txClient?: DBTransaction, // Opsional: jika ingin di-chaining di dalam transaksi luar yang mengunci stok
) {
    const executeOperations = async (tx: DBTransaction) => {
        // STEP 1: Insert ke tabel `transactions`
        const [newTransaction] = await tx
            .insert(transactions)
            .values({
                storeId: input.storeId,
                userId: input.userId,
                invoiceNumber: input.invoiceNumber,
                subtotal: input.subtotal.toString(),
                discountPercent: input.discountPercent?.toString(),
                discount: input.discount?.toString(),
                serviceChargeRate: input.serviceChargeRate?.toString(),
                serviceCharge: input.serviceCharge?.toString(),
                taxRate: input.taxRate?.toString(),
                tax: input.tax?.toString(),
                rounding: input.rounding?.toString(),
                totalAmount: input.totalAmount.toString(),
                paymentStatus: input.paymentStatus,
                isInstallment: input.isInstallment,
                dueDate: input.dueDate,
                cashierName: input.cashierName,
                customerId: input.customerId,
                customerName: input.customerName,
                customerPhone: input.customerPhone,
            })
            .returning({ id: transactions.id });

        if (!newTransaction?.id) {
            throw new Error(
                "Gagal membuat data transaksi utama (ID tidak ter-generate).",
            );
        }

        // STEP 2: Petakan ID Transaksi baru ke setiap item keranjang
        const itemsWithTxId = input.items.map((item) => ({
            transactionId: newTransaction.id,
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            productMerk: item.productMerk,
            variantSku: item.variantSku,
            isCustomPrice: item.isCustomPrice,
            originalPrice: item.originalPrice.toString(),
            price: item.price.toString(),
            quantity: item.quantity.toString(),
            subtotal: item.subtotal.toString(),
        }));

        // Bulk Insert ke tabel `transaction_items`
        await tx.insert(transactionItems).values(itemsWithTxId);

        // STEP 3: Insert rekam pembayaran awal ke `transaction_payments` jika ada uang yang dibayarkan
        if (input.isInstallment) {
            if (input.amountPaid > 0) {
                await tx.insert(transactionPayments).values({
                    transactionId: newTransaction.id,
                    amountPaid: input.amountPaid.toString(),
                    paymentMethod: input.paymentMethod,
                    note:
                        input.note ??
                        `Pembayaran cicilan awal sebesar ${input.amountPaid.toString()}`,
                });
            }
        } else {
            if (input.totalAmount > 0) {
                await tx.insert(transactionPayments).values({
                    transactionId: newTransaction.id,
                    amountPaid: input.totalAmount.toString(), // Pembayaran lunas mengambil total amount dari tx
                    paymentMethod: input.paymentMethod,
                    note: input.note ?? "Pembayaran lunas di kasir",
                });
            }
        }

        return {
            transactionId: newTransaction.id,
            invoiceNumber: input.invoiceNumber,
        };
    };

    // Jika txClient disuplai dari luar, langsung jalankan query (jangan panggil .transaction lagi)
    if (txClient) {
        return await executeOperations(txClient);
    }

    // Jika dipanggil mandiri tanpa external transaction, bungkus dengan internal db.transaction
    return await defaultDb.transaction(async (internalTx) => {
        return await executeOperations(internalTx);
    });
}
