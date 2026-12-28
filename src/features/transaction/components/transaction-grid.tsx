import {
    Receipt,
    Calendar,
    Layers,
    CheckCircle2,
    AlertCircle,
    Clock,
    XCircle,
    HelpCircle,
    ClockAlert,
    Wallet,
    CalendarRange,
    ArrowUpRight,
    Check,
    Copy,
    IdCard,
    ShoppingBag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatters } from "@/utils";
import { TransactionWithItems } from "../repositories/find-many";
import { PaymentStatus, paymentStatusOptions } from "@/db/schema";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

interface TransactionGridProps {
    storeSlug: string;
    transactions: TransactionWithItems[];
    currencyCode: string;
}

// 2. HELPER UNTUK MENDAPATKAN BADGE STATUS PEMBAYARAN YANG ELEGAN
export const getStatusConfig = (
    status: TransactionWithItems["paymentStatus"],
) => {
    switch (status) {
        case PaymentStatus.PAID:
            return {
                label: paymentStatusOptions.find(
                    (val) => val.value == PaymentStatus.PAID,
                )?.label,
                className:
                    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                icon: <CheckCircle2 className="h-3 w-3 mr-1 shrink-0" />,
            };
        case PaymentStatus.UNPAID:
            return {
                label: paymentStatusOptions.find(
                    (val) => val.value == PaymentStatus.UNPAID,
                )?.label,
                className: "bg-amber-500/10 text-amber-600 border-amber-500/20",
                icon: <AlertCircle className="h-3 w-3 mr-1 shrink-0" />,
            };
        case PaymentStatus.PARTIAL:
            return {
                label: paymentStatusOptions.find(
                    (val) => val.value == PaymentStatus.PARTIAL,
                )?.label,
                className: "bg-blue-500/10 text-blue-600 border-blue-500/20",
                icon: <Clock className="h-3 w-3 mr-1 shrink-0" />,
            };
        case PaymentStatus.OVERDUE:
            return {
                label: paymentStatusOptions.find(
                    (val) => val.value == PaymentStatus.OVERDUE,
                )?.label,
                className: "bg-rose-500/10 text-rose-600 border-rose-500/20",
                icon: <ClockAlert className="h-3 w-3 mr-1 shrink-0" />,
            };
        case PaymentStatus.CANCELLED:
            return {
                label: paymentStatusOptions.find(
                    (val) => val.value == PaymentStatus.CANCELLED,
                )?.label,
                className: "bg-slate-500/10 text-slate-600 border-slate-500/20",
                icon: <XCircle className="h-3 w-3 mr-1 shrink-0" />,
            };
        default:
            return {
                label: "Unknown",
                className: "bg-slate-100 text-slate-500 border-slate-200",
                icon: <HelpCircle className="h-3 w-3 mr-1 shrink-0" />,
            };
    }
};

// 2. HELPER UNTUK MENDAPATKAN BADGE STATUS PEMBAYARAN YANG ELEGAN
const getStatusTheme = (status: string) => {
    switch (status) {
        case PaymentStatus.PAID:
            return {
                cardBg: "from-emerald-500/10 via-emerald-500/5 to-transparent",
                accentBar: "bg-emerald-500",
                invoiceText:
                    "group-hover:text-emerald-600 dark:group-hover:text-emerald-400",
            };
        case PaymentStatus.UNPAID:
            return {
                cardBg: "from-amber-500/10 via-amber-500/5 to-transparent",
                accentBar: "bg-amber-500",
                invoiceText:
                    "group-hover:text-amber-600 dark:group-hover:text-amber-400",
            };
        case PaymentStatus.PARTIAL:
            return {
                cardBg: "from-blue-500/10 via-blue-500/5 to-transparent",
                accentBar: "bg-blue-600",
                invoiceText:
                    "group-hover:text-blue-600 dark:group-hover:text-blue-400",
            };
        case PaymentStatus.OVERDUE:
            return {
                cardBg: "from-rose-500/10 via-rose-500/5 to-transparent",
                accentBar: "bg-rose-500",
                invoiceText:
                    "group-hover:text-rose-600 dark:group-hover:text-rose-400",
            };
        default:
            return {
                cardBg: "from-slate-500/10 via-slate-500/5 to-transparent",
                accentBar: "bg-slate-500",
                invoiceText:
                    "group-hover:text-slate-700 dark:group-hover:text-slate-300",
            };
    }
};
export function TransactionGrid({
    storeSlug,
    transactions,
    currencyCode,
}: TransactionGridProps) {
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleCopyInvoice = async (
        e: React.MouseEvent,
        txId: string,
        invoiceNumber: string,
    ) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            await navigator.clipboard.writeText(invoiceNumber);
            setCopiedId(txId);
            toast.success(`Invoice ${invoiceNumber} disalin`);
            setTimeout(() => setCopiedId(null), 2000);
        } catch {
            toast.error("Gagal menyalin nomor invoice");
        }
    };

    if (!transactions || transactions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-64 bg-card/50">
                <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                    <Receipt className="h-7 w-7 text-slate-400 stroke-[1.5]" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                    Belum ada riwayat transaksi
                </h3>
                <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
                    Ubah parameter filter atau buat transaksi penjualan baru
                    untuk melihat daftar di sini.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
            {transactions.map((tx) => {
                const status = getStatusConfig(tx.paymentStatus);
                const theme = getStatusTheme(tx.paymentStatus);
                const totalItemsCount = tx.transactionItems.reduce(
                    (acc, item) =>
                        acc + (parseInt(item.quantity || "0", 10) || 0),
                    0,
                );

                return (
                    <Link
                        href={`/stores/${storeSlug}/transactions/${tx.id}`}
                        key={tx.id}
                        className="group relative h-full flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-card text-card-foreground shadow-xs hover:shadow-xl hover:shadow-slate-200/60 dark:hover:shadow-black/40 hover:-translate-y-1 active:translate-y-0 active:scale-[0.99] transition-all duration-300 overflow-hidden"
                    >
                        {/* Top Accent Line sesuai status */}
                        <div
                            className={`h-1 w-full ${theme.accentBar} opacity-80 group-hover:opacity-100 transition-opacity`}
                        />

                        {/* Subtle Radial Glow saat Hover */}
                        <div
                            className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${theme.cardBg} opacity-50 group-hover:opacity-100 transition-opacity duration-300`}
                        />

                        {/* ─── Body Kartu ─── */}
                        <div className="relative p-4 sm:p-5 flex-1 flex flex-col gap-2">
                            {/* Baris 1: Label Invoice & Badge Status (Sejajar 1 Baris), lalu Full Nomor Invoice di bawahnya */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Invoice
                                    </span>

                                    <Badge
                                        variant="outline"
                                        className={`rounded-full font-semibold text-[10px] px-2.5 py-0.5 shrink-0 inline-flex items-center whitespace-nowrap bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm shadow-2xs ${status.className}`}
                                    >
                                        {status.icon}
                                        <span>{status.label}</span>
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                                    <p
                                        className={`font-mono text-xs font-bold text-slate-800 dark:text-slate-100 break-all transition-colors ${theme.invoiceText}`}
                                    >
                                        {tx.invoiceNumber}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={(e) =>
                                            handleCopyInvoice(
                                                e,
                                                tx.id,
                                                tx.invoiceNumber,
                                            )
                                        }
                                        title="Salin nomor invoice"
                                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                                    >
                                        {copiedId === tx.id ? (
                                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                                        ) : (
                                            <Copy className="h-3.5 w-3.5" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Baris 2: Hero Nominal Tagihan & Info Transaksi yang Lebih Rapi */}
                            <div className="space-y-2.5">
                                <div>
                                    <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                                        Total Tagihan
                                    </span>
                                    <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums leading-tight mt-0.5">
                                        {formatCurrency(
                                            tx.totalAmount,
                                            currencyCode,
                                        )}
                                    </p>
                                </div>

                                {/* Grid Meta: Pembeli di atas, Kasir & Tanggal sejajar rapi */}
                                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                                    <div className="flex items-center gap-2 text-xs min-w-0">
                                        <ShoppingBag className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                                        <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                                            {tx.customerName ||
                                                "Pelanggan Umum"}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                        <span className="inline-flex items-center gap-1.5 min-w-0">
                                            <IdCard className="h-3 w-3 shrink-0" />
                                            <span className="truncate">
                                                {tx.cashierName}
                                            </span>
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 shrink-0 tabular-nums">
                                            <Calendar className="h-3 w-3 shrink-0" />
                                            {formatDate(
                                                tx.createdAt,
                                                formatters.date,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Divider Halus */}
                            <div className="border-t border-dashed border-slate-200/80 dark:border-slate-800" />

                            {/* Baris 3: Ringkasan Item Produk */}
                            <div className="space-y-2 flex-1">
                                <div className="flex items-center justify-between text-[11px]">
                                    <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                                        <Layers className="h-3 w-3" />
                                        Ringkasan Item
                                    </span>
                                    <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                                        {totalItemsCount} pcs
                                    </span>
                                </div>

                                <div className="space-y-1.5">
                                    {tx.transactionItems
                                        .slice(0, 2)
                                        .map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-2 text-xs"
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="h-5 w-5 rounded-md bg-slate-100 dark:bg-slate-800 text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
                                                        {item.productName.slice(
                                                            0,
                                                            2,
                                                        )}
                                                    </span>
                                                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                                                        {item.productName}
                                                    </span>
                                                </div>
                                                <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                                                    ×{item.quantity}
                                                </span>
                                            </div>
                                        ))}

                                    {tx.transactionItems.length > 2 && (
                                        <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 pl-7">
                                            +{tx.transactionItems.length - 2}{" "}
                                            produk lainnya
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* ─── Footer: Tipe Pembayaran & Aksi ─── */}
                        <div className="relative px-4 sm:px-5 py-3 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                            {tx.isInstallment ? (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                                    <CalendarRange className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                                    <span className="truncate">
                                        Tempo:{" "}
                                        {formatDate(
                                            tx.dueDate,
                                            formatters.date,
                                        )}
                                    </span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                    <Wallet className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                    <span>Tunai (Lunas)</span>
                                </span>
                            )}

                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 group-hover:text-foreground transition-colors shrink-0">
                                <span className="hidden sm:inline">Detail</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}
