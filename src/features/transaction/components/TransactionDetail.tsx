"use client";

import { useEffect, useState } from "react";
import {
    User,
    Calendar,
    CreditCard,
    Printer,
    Download,
    Coins,
    Package,
    Wallet,
    HandCoins,
    DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatters } from "@/utils"; // Gunakan utils format Anda
import { PaymentMethod } from "@/db/schema";
import { useTransaction } from "../hooks/use-transaction";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getStatusConfig } from "./transaction-grid";
import InstallmentPaymentModal from "./InstallmentPaymentModal";
import { usePaymentMutation, usePaymentRequest } from "../hooks/use-payment";
import { useStoreSettings } from "@/features/store/hooks/use-store-settings";
import { DEFAULT_CURRENCY } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function TransactionDetail({
    storeSlug,
    id,
}: {
    id: string;
    storeSlug: string;
}) {
    const router = useRouter();
    const { data: tx, isLoading } = useTransaction(id, storeSlug);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { mutateAsync, isPending } = usePaymentMutation();

    // Mengambil data setting store
    const { data: storeAndSettings } = useStoreSettings(storeSlug);
    const settings = storeAndSettings?.settings ?? null;

    // Dapatkan currency code dari settings contoh:"id-ID"
    const currencyCode = settings?.currencyCode ?? DEFAULT_CURRENCY;

    // ==========================================
    // 1. TANGANI EFEK SAMPING (TOAST & REDIRECT)
    // ==========================================
    useEffect(() => {
        // Jalankan HANYA jika loading sudah selesai DAN data memang tidak ditemukan
        if (!isLoading && !tx) {
            toast.error("Data Transaksi tidak ditemukan");
            router.push(`/stores/${storeSlug}/transactions`);
        }
    }, [tx, isLoading, storeSlug, router]);

    // ==========================================
    // 2. EARLY RETURN UNTUK STATE LOADING
    // ==========================================
    if (isLoading) {
        return (
            <Card className="w-full">
                <CardHeader>
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="aspect-video w-full" />
                </CardContent>
            </Card>
        );
    }

    // ==========================================
    // 3. EARLY RETURN UNTUK STATE DATA KOSONG
    // ==========================================
    // Return UI minimal agar kode di bawah tidak dieksekusi saat redirect sedang berjalan
    if (!tx) {
        return null;
    }

    // ==========================================
    // 4. KODE AMAN DIEKSEKUSI (Data Pasti Ada)
    // ==========================================
    const status = getStatusConfig(tx.paymentStatus);
    const totalPaid = tx.transactionPayments.reduce(
        (acc, p) => acc + parseInt(p.amountPaid),
        0,
    );
    const remainingBill = parseInt(tx.totalAmount) - totalPaid;

    const handleSubmitPayment = async (
        amount: number,
        method: string,
        note: string,
    ) => {
        try {
            if (note == "") {
                const seq = tx.transactionPayments
                    ? tx.transactionPayments.length + 1
                    : 1;
                note = `Pembayaran cicilan ke-${seq}`;
            }
            const payload: usePaymentRequest = {
                storeSlug: storeSlug,
                transactionId: tx.id,
                amountPaid: amount,
                paymentMethod: method,
                note: note,
            };
            await mutateAsync(payload);

            setIsModalOpen(false); // 3. Tutup modal setelah sukses

            // if (mutate) mutate(); // Refresh data transaksi agar sisa tagihan terupdate otomatis
        } catch (error) {
            toast.error("Terjadi kesalahan, silakan coba lagi");
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* ─── HEADER BAR & ACTIONS ─── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                {/* Invoice Number & Status Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0">
                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate tabular-nums">
                        {tx.invoiceNumber}
                    </h1>
                    <Badge
                        variant="outline"
                        className={`w-fit rounded-full font-semibold text-xs px-3 py-0.5 inline-flex items-center gap-1.5 shrink-0 ${status.className}`}
                    >
                        {status.icon}
                        <span>{status.label}</span>
                    </Badge>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto shrink-0">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 rounded-lg font-medium text-xs gap-1.5 justify-center border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                        <Download className="h-3.5 w-3.5 shrink-0" />
                        <span>Unduh PDF</span>
                    </Button>
                    <Button
                        size="sm"
                        className="h-9 rounded-lg font-medium text-xs gap-1.5 justify-center bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer"
                    >
                        <Printer className="h-3.5 w-3.5 shrink-0" />
                        <span>Cetak Struk</span>
                    </Button>
                </div>
            </div>

            {/* ─── UTAMA: SPLIT GRID LAYOUT ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* KOLOM KIRI (2/3): INFORMASI BARANG & RIWAYAT BAYAR */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Box 1: Daftar Produk Belanja */}
                    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-card text-card-foreground shadow-sm overflow-hidden">
                        {/* Header dengan icon berlatar lembut */}
                        <div className="px-4 py-3.5 sm:px-5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/70 dark:to-slate-900/30 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                    <Package className="h-4 w-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-none">
                                        Daftar Produk
                                    </h2>
                                    <p className="text-[11px] text-muted-foreground mt-0.5">
                                        Rincian item dalam transaksi ini
                                    </p>
                                </div>
                            </div>
                            <Badge
                                variant="secondary"
                                className="rounded-full text-[11px] font-semibold px-2.5 py-0.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 border-0 tabular-nums"
                            >
                                {tx.transactionItems.length} item
                            </Badge>
                        </div>

                        {/* List Item */}
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                            {tx.transactionItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="group p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-indigo-50/30 dark:hover:bg-slate-900/40 transition-colors"
                                >
                                    {/* Kiri: Avatar + Info Produk */}
                                    <div className="flex items-start gap-3 min-w-0">
                                        <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 group-hover:bg-indigo-500/10 group-hover:text-indigo-600 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/30 transition-colors font-bold text-xs uppercase">
                                            {item.productName.slice(0, 2)}
                                        </div>

                                        <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                                                    {item.productName}
                                                </span>
                                                {item.isCustomPrice && (
                                                    <Badge
                                                        variant="outline"
                                                        className="rounded-full text-[10px] font-medium px-2 py-0 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 shrink-0"
                                                    >
                                                        Harga Custom
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                                                <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded-md font-mono text-[11px]">
                                                    {item.variantSku}
                                                </span>
                                                {item.productMerk && (
                                                    <>
                                                        <span className="text-slate-300 dark:text-slate-700">
                                                            •
                                                        </span>
                                                        <span>
                                                            {item.productMerk}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Kanan: Subtotal + Kalkulasi */}
                                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1 shrink-0 pt-2 sm:pt-0 border-t border-dashed border-slate-200/70 dark:border-slate-800 sm:border-0 pl-0 sm:pl-4">
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums order-1 sm:order-2">
                                            {item.isCustomPrice ? (
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="line-through opacity-60">
                                                        {formatCurrency(
                                                            item.originalPrice,
                                                            currencyCode,
                                                        )}
                                                    </span>
                                                    <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                                                        {formatCurrency(
                                                            item.price,
                                                            currencyCode,
                                                        )}
                                                    </span>
                                                </span>
                                            ) : (
                                                <span>
                                                    {formatCurrency(
                                                        item.price,
                                                        currencyCode,
                                                    )}
                                                </span>
                                            )}
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                                × {item.quantity}
                                            </span>
                                        </div>
                                        <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 tabular-nums order-2 sm:order-1">
                                            {formatCurrency(
                                                item.subtotal,
                                                currencyCode,
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Box 2: Riwayat Pembayaran (Timeline Style) */}
                    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-card text-card-foreground shadow-sm overflow-hidden">
                        <div className="px-4 py-3.5 sm:px-5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/70 dark:to-slate-900/30 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <Coins className="h-4 w-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-none">
                                        Riwayat Pembayaran
                                    </h2>
                                    <p className="text-[11px] text-muted-foreground mt-0.5">
                                        {tx.transactionPayments.length}{" "}
                                        transaksi masuk tercatat
                                    </p>
                                </div>
                            </div>

                            {remainingBill > 0 ? (
                                <Badge
                                    variant="outline"
                                    className="rounded-full text-[11px] font-semibold px-2.5 py-0.5 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 tabular-nums"
                                >
                                    Sisa:{" "}
                                    {formatCurrency(
                                        remainingBill,
                                        currencyCode,
                                    )}
                                </Badge>
                            ) : (
                                <Badge
                                    variant="outline"
                                    className="rounded-full text-[11px] font-semibold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
                                >
                                    Lunas
                                </Badge>
                            )}
                        </div>

                        <div className="p-4 sm:p-5 space-y-4">
                            {/* Progress Bar Pelunasan (hanya tampil jika masih ada sisa utang) */}
                            {remainingBill > 0 &&
                                Number(tx.totalAmount) > 0 && (
                                    <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-medium text-amber-800 dark:text-amber-300">
                                                Progres Pelunasan
                                            </span>
                                            <span className="font-bold text-amber-900 dark:text-amber-200 tabular-nums">
                                                {Math.min(
                                                    100,
                                                    Math.round(
                                                        ((Number(
                                                            tx.totalAmount,
                                                        ) -
                                                            remainingBill) /
                                                            Number(
                                                                tx.totalAmount,
                                                            )) *
                                                            100,
                                                    ),
                                                )}
                                                %
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-amber-200/60 dark:bg-amber-900/40 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.max(
                                                            0,
                                                            ((Number(
                                                                tx.totalAmount,
                                                            ) -
                                                                remainingBill) /
                                                                Number(
                                                                    tx.totalAmount,
                                                                )) *
                                                                100,
                                                        ),
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}

                            {tx.transactionPayments.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20">
                                    <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                                        <Coins className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Belum ada pembayaran
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                                        Pembayaran atau cicilan yang masuk akan
                                        tampil secara berurutan di sini.
                                    </p>
                                </div>
                            ) : (
                                /* Vertical Timeline */
                                <div className="relative pl-6 space-y-3 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
                                    {tx.transactionPayments.map((payment) => {
                                        const dotColor =
                                            payment.paymentMethod ===
                                            PaymentMethod.CASH
                                                ? "bg-emerald-500 ring-emerald-100 dark:ring-emerald-950"
                                                : payment.paymentMethod ===
                                                    PaymentMethod.TRANSFER
                                                  ? "bg-sky-500 ring-sky-100 dark:ring-sky-950"
                                                  : "bg-purple-500 ring-purple-100 dark:ring-purple-950";

                                        return (
                                            <div
                                                key={payment.id}
                                                className="relative"
                                            >
                                                {/* Timeline Dot */}
                                                <span
                                                    className={`absolute -left-6 top-4 h-3 w-3 rounded-full ring-4 ${dotColor}`}
                                                />

                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                                                    <div className="space-y-1.5 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <Badge
                                                                variant="secondary"
                                                                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border-0 ${
                                                                    payment.paymentMethod ===
                                                                    PaymentMethod.CASH
                                                                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                                                        : payment.paymentMethod ===
                                                                            PaymentMethod.TRANSFER
                                                                          ? "bg-sky-500/10 text-sky-700 dark:text-sky-400"
                                                                          : "bg-purple-500/10 text-purple-700 dark:text-purple-400"
                                                                }`}
                                                            >
                                                                {payment.paymentMethod ===
                                                                PaymentMethod.CASH ? (
                                                                    <Wallet className="h-3 w-3" />
                                                                ) : payment.paymentMethod ===
                                                                  PaymentMethod.TRANSFER ? (
                                                                    <CreditCard className="h-3 w-3" />
                                                                ) : (
                                                                    <DollarSign className="h-3 w-3" />
                                                                )}
                                                                {payment.paymentMethod.toUpperCase()}
                                                            </Badge>
                                                            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                                <Calendar className="h-3 w-3" />
                                                                {payment.createdAt
                                                                    ? formatDate(
                                                                          payment.createdAt,
                                                                          formatters.date,
                                                                      )
                                                                    : "Menunggu Konfirmasi"}
                                                            </span>
                                                        </div>

                                                        {payment.note && (
                                                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                                                {payment.note}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="sm:text-right shrink-0 pt-2 sm:pt-0 border-t border-dashed border-slate-200/70 dark:border-slate-800 sm:border-0 flex items-center justify-between sm:block">
                                                        <span className="text-[11px] text-muted-foreground sm:hidden">
                                                            Nominal Masuk
                                                        </span>
                                                        <p className="font-bold text-sm sm:text-base text-emerald-600 dark:text-emerald-400 tabular-nums">
                                                            +{" "}
                                                            {formatCurrency(
                                                                payment.amountPaid,
                                                                currencyCode,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {remainingBill > 0 && (
                                <Button
                                    onClick={() => setIsModalOpen(true)}
                                    className="w-full sm:w-auto rounded-xl font-semibold text-xs gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-sm h-10 px-5 text-white cursor-pointer"
                                >
                                    <HandCoins className="h-4 w-4" />
                                    Bayar Sisa Utang
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* KOLOM KANAN (1/3): STRUK BELANJA RINGKAS (DIGITAL RECEIPT VIEW) */}
                <div className="rounded-2xl border bg-card text-card-foreground shadow-md overflow-hidden relative border-slate-200/80 dark:border-slate-800">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

                    <div className="p-5 space-y-5">
                        {/* Kop Nota Singkat */}
                        <div className="text-center space-y-1 pt-2">
                            <p className="text-sm font-extrabold tracking-wider text-muted-foreground uppercase">
                                Ringkasan Nota Penjualan
                            </p>
                            <p className="font-mono text-sm text-slate-500">
                                {formatDate(tx.createdAt, formatters.dateFull)}
                            </p>
                        </div>

                        {/* Meta Kasir */}
                        <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl space-y-2 text-xs">
                            <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                                <span className="flex items-center gap-1 text-slate-400 font-medium">
                                    <User className="h-3.5 w-3.5" /> Operator
                                    Kasir
                                </span>
                                <span className="font-bold">
                                    {tx.cashierName}
                                </span>
                            </div>
                            <hr className="border-t border-border/60" />
                            {tx.customerId && (
                                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                                    <span className="flex items-center gap-1 text-slate-400 font-medium">
                                        <User className="h-3.5 w-3.5" />{" "}
                                        Pelanggan
                                    </span>
                                    <span className="font-bold">
                                        {tx.customerName}
                                    </span>
                                </div>
                            )}
                            {/* {tx.isInstallment && (
                                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 border-t border-slate-200/50 dark:border-slate-800/50 pt-2">
                                    <span className="flex items-center gap-1 text-slate-400 font-medium">
                                        <CreditCard className="h-3.5 w-3.5" />{" "}
                                        Jatuh Tempo Tenor
                                    </span>
                                    <span className="font-bold text-amber-600 dark:text-amber-400">
                                        {tx.dueDate
                                            ? formatDate(
                                                  tx.dueDate,
                                                  formatters.date,
                                              )
                                            : "-"}
                                    </span>
                                </div>
                            )} */}
                        </div>

                        {/* Matematika Perhitungan Biaya */}
                        <div className="space-y-2.5 text-xs border-t border-dashed pt-4 border-slate-200 dark:border-slate-800">
                            <div className="flex justify-between text-muted-foreground font-medium">
                                <span>Subtotal Barang</span>
                                <span className="font-mono font-semibold">
                                    {formatCurrency(tx.subtotal, currencyCode)}
                                </span>
                            </div>
                            {Number(tx.discount) > 0 && (
                                <div className="flex justify-between font-medium">
                                    <span className="text-muted-foreground">
                                        Diskon {Number(tx.discountPercent)}%
                                    </span>
                                    <span className="font-mono text-emerald-500  font-semibold">
                                        {" - "}
                                        {formatCurrency(
                                            tx.discount,
                                            currencyCode,
                                        )}
                                    </span>
                                </div>
                            )}
                            {Number(tx.serviceChargeRate) > 0 && (
                                <div className="flex justify-between font-medium">
                                    <span className="text-muted-foreground">
                                        Biaya Layanan{" "}
                                        {Number(tx.serviceChargeRate)}%
                                    </span>
                                    <span className="font-mono text-rose-500 font-semibold">
                                        {" + "}
                                        {formatCurrency(
                                            tx.serviceCharge,
                                            currencyCode,
                                        )}
                                    </span>
                                </div>
                            )}
                            {Number(tx.taxRate) > 0 && (
                                <div className="flex justify-between  font-medium">
                                    <span className="text-muted-foreground">
                                        Pajak {Number(tx.taxRate)}%
                                    </span>
                                    <span className="font-mono  text-rose-500  font-semibold">
                                        {" + "}
                                        {formatCurrency(tx.tax, currencyCode)}
                                    </span>
                                </div>
                            )}
                            {Number(tx.rounding) > 0 && (
                                <div className="flex justify-between font-medium">
                                    <span className="text-muted-foreground">
                                        Pembulatan
                                    </span>
                                    <span className="font-mono  text-rose-500  font-semibold">
                                        {formatCurrency(
                                            tx.rounding,
                                            currencyCode,
                                        )}
                                    </span>
                                </div>
                            )}

                            {/* Grand Total */}
                            <div className="flex justify-between items-baseline pt-3 border-t border-slate-100 dark:border-slate-800">
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                    Total Akhir Nota
                                </span>
                                <span className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                                    {formatCurrency(
                                        tx.totalAmount,
                                        currencyCode,
                                    )}
                                </span>
                            </div>
                        </div>

                        {/* Status Sisa Piutang (Jika Partial/Cicilan) */}
                        {tx.isInstallment && (
                            <div className="rounded-xl border border-dashed p-3 bg-indigo-50/20 dark:bg-indigo-950/10 space-y-2 text-xs">
                                <div className="flex justify-between font-medium text-slate-500">
                                    <span>Dana Masuk (Paid)</span>
                                    <span className="font-mono font-bold text-emerald-600">
                                        {formatCurrency(
                                            totalPaid,
                                            currencyCode,
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200 border-t border-indigo-100/40 dark:border-indigo-900/40 pt-2">
                                    <span>Sisa Piutang Toko</span>
                                    <span className="font-mono font-extrabold text-rose-500">
                                        {formatCurrency(
                                            remainingBill,
                                            currencyCode,
                                        )}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <InstallmentPaymentModal
                    key={tx.id}
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)} // Mengubah state jadi false untuk menutup modal
                    remainingBill={remainingBill} // Mengirim data sisa tagihan ke modal
                    onSubmitPayment={handleSubmitPayment} // Mengirim fungsi submit ke modal
                />
            )}
        </div>
    );
}
