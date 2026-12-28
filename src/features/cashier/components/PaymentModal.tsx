"use client";

import { useRef, useState } from "react";
import { useCartStore } from "@/features/cashier/store/useCartStore";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Wallet,
    Landmark,
    CheckCircle,
    ArrowLeftRight,
    QrCode,
} from "lucide-react";
import { toast } from "sonner";
import { useCheckoutMutation } from "@/features/transaction/hooks/use-checkout";
import { ProfileRow } from "@/db/schema";
import { useStoreSettings } from "@/features/store/hooks/use-store-settings";
import { formatCurrency } from "@/utils";
import { CustomerSelector } from "@/features/customers/components/CustomerSelector";
import { normalizeRate } from "@/utils/calculation";

interface PaymentModalProps {
    profile: ProfileRow;
    storeSlug: string;
    currencyCode: string;
    isOpen: boolean;
    requireCustomerForOrder: boolean;
    onOpenChange: (open: boolean) => void;
}

export function PaymentModal({
    profile,
    storeSlug,
    currencyCode,
    isOpen,
    requireCustomerForOrder,
    onOpenChange,
}: PaymentModalProps) {
    const { cart, getTotals, clearCart, setSheetOpen, selectedCustomer } =
        useCartStore();
    const { data: settingsData } = useStoreSettings(storeSlug);
    const settings = settingsData?.settings;
    const taxEnabled = settings?.taxEnabled ?? false;
    const taxRate = taxEnabled ? normalizeRate(settings?.taxRate) : 0;

    const serviceChargeEnabled = settings?.serviceChargeEnabled ?? false;
    const serviceChargeRate = serviceChargeEnabled
        ? normalizeRate(settings?.serviceChargeRate)
        : 0;

    const {
        subTotal,
        effectiveDiscountPercent,
        discountAmount,
        serviceChargeAmount,
        taxAmount,
        roundingAmount,
        grandTotal,
    } = getTotals({
        allowManualDiscount: settings?.allowManualDiscount ?? false,
        maxDiscountPercent: settings?.maxDiscountPercent ?? 100,
        taxEnabled: taxEnabled,
        taxRate: taxRate,
        serviceChargeEnabled: serviceChargeEnabled,
        serviceChargeRate: serviceChargeRate,
        roundingMode: settings?.roundingMode ?? "none",
    });

    const cashInputRef = useRef<HTMLInputElement>(null);
    const [paymentStatus, setPaymentStatus] = useState<"cash" | "credit">(
        "cash",
    );
    const [paymentMethod, setPaymentMethod] = useState<
        "cash" | "transfer" | "qris"
    >("cash");
    const [cashAmount, setCashAmount] = useState<number>(0);
    const [note, setNote] = useState<string>("");

    const isInstallment = paymentStatus === "credit";
    const isUnpaidCredit = isInstallment && cashAmount <= 0;

    function handlePaymentStatus(val: "cash" | "credit") {
        setPaymentStatus(val);
        if (val === "credit") {
            setCashAmount(0);
            setPaymentMethod("cash");
            setNote("");
            return;
        }

        // Saat kembali ke mode Lunas
        if (paymentMethod !== "cash") {
            setCashAmount(grandTotal);
        } else {
            setCashAmount(0);
        }
    }

    function handlePaymentMethodChange(val: "cash" | "transfer" | "qris") {
        setPaymentMethod(val);
        if (!isInstallment && val !== "cash") {
            setCashAmount(grandTotal);
        }
    }

    function handleDpChange(value: number) {
        setCashAmount(value);

        // Jika DP dihapus menjadi 0, bersihkan metode
        if (value <= 0) {
            setPaymentMethod("cash");
        }
    }

    const cashBack = cashAmount > grandTotal ? cashAmount - grandTotal : 0;
    const remainingDebt = grandTotal > cashAmount ? grandTotal - cashAmount : 0;

    const { mutateAsync: checkout, isPending } = useCheckoutMutation(storeSlug);

    const handleCheckoutSubmit = async () => {
        if (cart.length === 0) {
            toast.error("Keranjang masih kosong");
            return;
        }

        if (requireCustomerForOrder) {
            if (!selectedCustomer) {
                toast.error(
                    "Wajib pilih pelanggan, Cek pengaturan toko untuk mengubah",
                );
                return;
            }
        }

        if (!isInstallment && cashAmount < grandTotal) {
            toast.error("Nominal pembayaran kurang!");
            return;
        }

        if (isInstallment && cashAmount >= grandTotal) {
            toast.error(
                "Pembayaran melebihi tagihan, silahkan gunakan transaksi Tunai (Lunas)",
            );
            return;
        }

        try {
            const payload = {
                cashierName: profile.fullName,
                customerId: selectedCustomer?.id ?? null,
                cart,
                isInstallment,
                paymentMethod,
                note: note.trim() || null,
                subTotal,
                discountPercent: effectiveDiscountPercent,
                discountAmount,
                serviceChargeAmount,
                taxAmount,
                roundingAmount,
                grandTotal,
                cashAmount,
            };

            await checkout(payload);

            // Hanya reset & tutup modal jika transaksi sukses
            clearCart();
            setCashAmount(0);
            setPaymentStatus("cash");
            setPaymentMethod("cash");
            setNote("");
            setSheetOpen(false);
            onOpenChange(false);
        } catch (error) {
            console.error(error);
        }
    };

    function handleOpenChange(open: boolean) {
        if (!open) {
            setPaymentStatus("cash");
            setPaymentMethod("cash");
            setCashAmount(0);
            setNote("");
        }
        onOpenChange(open);
    }

    function handlePass() {
        setCashAmount(grandTotal);
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent
                className="rounded-xl p-4"
                onOpenAutoFocus={(e) => {
                    e.preventDefault(); // Mencegah Radix memfokuskan tombol X (close)
                    cashInputRef.current?.focus();
                }}
            >
                <DialogHeader>
                    <DialogTitle className="text-center text-muted-foreground font-medium text-sm uppercase tracking-wider">
                        Konfirmasi Pembayaran
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Pilih status pembayaran dan masukkan nominal uang yang
                        diterima
                    </DialogDescription>
                </DialogHeader>

                <div className="text-center py-1">
                    <span className="text-xs text-muted-foreground">
                        TOTAL TAGIHAN
                    </span>
                    <h2 className="text-4xl font-black text-emerald-500 mt-0.5 tabular-nums">
                        {formatCurrency(grandTotal, currencyCode)}
                    </h2>
                </div>

                <div className="space-y-1">
                    <Label className="text-xs font-semibold text-muted-foreground">
                        Status Pembayaran
                    </Label>
                    <Tabs
                        value={paymentStatus}
                        onValueChange={(val) =>
                            handlePaymentStatus(val as "cash" | "credit")
                        }
                    >
                        <TabsList className="grid w-full grid-cols-2 h-11 bg-muted p-1 rounded-lg">
                            <TabsTrigger
                                value="cash"
                                className="font-semibold text-xs rounded-md gap-1.5 data-[state=active]:bg-background data-[state=active]:text-primary"
                            >
                                <Wallet className="h-3.5 w-3.5" /> Tunai (Lunas)
                            </TabsTrigger>
                            <TabsTrigger
                                value="credit"
                                className="font-semibold text-xs rounded-md gap-1.5 data-[state=active]:bg-amber-600 data-[state=active]:text-white"
                            >
                                <Landmark className="h-3.5 w-3.5" /> Cicilan
                                (Kredit)
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                <div className="space-y-4 min-h-[130px] p-4 bg-muted/30 rounded-xl border border-dashed">
                    {paymentStatus === "cash" ? (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label
                                        htmlFor="cash-input"
                                        className="text-xs font-medium"
                                    >
                                        Uang yang Diterima
                                    </Label>
                                    <Button
                                        type="button"
                                        className="cursor-pointer bg-emerald-300 hover:bg-emerald-400"
                                        size="xs"
                                        variant="secondary"
                                        onClick={handlePass}
                                    >
                                        <CheckCircle></CheckCircle>
                                        Uang pas
                                    </Button>
                                </div>
                                <Input
                                    id="cash-input"
                                    ref={cashInputRef}
                                    type="number"
                                    min={0}
                                    value={cashAmount === 0 ? "" : cashAmount}
                                    placeholder="Masukkan nominal..."
                                    className="text-lg font-bold py-5"
                                    onKeyDown={(e) => {
                                        if (
                                            ["-", "e", "E", "+"].includes(e.key)
                                        ) {
                                            e.preventDefault();
                                        }
                                    }}
                                    onChange={(e) => {
                                        const value = Math.max(
                                            0,
                                            Number(e.target.value) || 0,
                                        );
                                        setCashAmount(value);
                                    }}
                                />
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t">
                                <span className="text-xs font-medium text-muted-foreground">
                                    Kembalian:
                                </span>
                                <span
                                    className={`text-lg font-black tabular-nums ${cashBack >= 0 ? "text-emerald-500" : "text-destructive"}`}
                                >
                                    {/* Rp {cashBack.toLocaleString("id-ID")} */}
                                    {formatCurrency(cashBack, currencyCode)}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="dp-input"
                                    className="text-xs font-medium"
                                >
                                    Uang Muka / DP
                                </Label>
                                <Input
                                    id="dp-input"
                                    type="number"
                                    min={0}
                                    value={cashAmount === 0 ? "" : cashAmount}
                                    placeholder="Kosongkan jika tanpa DP"
                                    className="text-lg font-bold py-5 text-amber-600 focus-visible:ring-amber-500"
                                    onKeyDown={(e) => {
                                        if (
                                            ["-", "e", "E", "+"].includes(e.key)
                                        ) {
                                            e.preventDefault();
                                        }
                                    }}
                                    onChange={(e) => {
                                        const value = Math.max(
                                            0,
                                            Number(e.target.value) || 0,
                                        );
                                        handleDpChange(value);
                                    }}
                                />
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t">
                                <span className="text-xs font-medium text-muted-foreground">
                                    Sisa Piutang:
                                </span>
                                <span className="text-lg font-black text-amber-600 tabular-nums">
                                    {formatCurrency(
                                        remainingDebt,
                                        currencyCode,
                                    )}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
                {/* Blok 1: Pilihan Metode Pembayaran (disembunyikan jika Cicilan tanpa DP) */}
                {!isUnpaidCredit ? (
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold text-muted-foreground">
                            Metode Pembayaran
                        </Label>
                        <div className="grid grid-cols-3 gap-2">
                            <Button
                                type="button"
                                variant={
                                    paymentMethod === "cash"
                                        ? "default"
                                        : "outline"
                                }
                                size="sm"
                                className="h-10 text-xs font-semibold gap-1.5 cursor-pointer"
                                onClick={() =>
                                    handlePaymentMethodChange("cash")
                                }
                            >
                                <Wallet className="h-3.5 w-3.5" /> Cash
                            </Button>
                            <Button
                                type="button"
                                variant={
                                    paymentMethod === "transfer"
                                        ? "default"
                                        : "outline"
                                }
                                size="sm"
                                className="h-10 text-xs font-semibold gap-1.5 cursor-pointer"
                                onClick={() =>
                                    handlePaymentMethodChange("transfer")
                                }
                            >
                                <ArrowLeftRight className="h-3.5 w-3.5" />{" "}
                                Transfer
                            </Button>
                            <Button
                                type="button"
                                variant={
                                    paymentMethod === "qris"
                                        ? "default"
                                        : "outline"
                                }
                                size="sm"
                                className="h-10 text-xs font-semibold gap-1.5 cursor-pointer"
                                onClick={() =>
                                    handlePaymentMethodChange("qris")
                                }
                            >
                                <QrCode className="h-3.5 w-3.5" /> QRIS
                            </Button>
                        </div>
                    </div>
                ) : (
                    <p className="text-xs text-center bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800">
                        Tidak ada uang muka (DP). Seluruh tagihan akan dicatat
                        sebagai piutang.
                    </p>
                )}

                {/* Blok 2: Input Catatan (terpisah, tampil jika Cicilan ATAU non-tunai) */}
                {(isInstallment || paymentMethod !== "cash") && (
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="payment-note"
                            className="text-xs font-medium text-muted-foreground"
                        >
                            {isUnpaidCredit
                                ? "Catatan Piutang / Jatuh Tempo (Opsional)"
                                : "Catatan Pembayaran (Opsional)"}
                        </Label>
                        <Input
                            id="payment-note"
                            type="text"
                            value={note}
                            placeholder={
                                isUnpaidCredit
                                    ? "Contoh: Janji bayar tgl 5"
                                    : paymentMethod === "transfer"
                                      ? "Contoh: Transfer BCA a.n. Budi"
                                      : paymentMethod === "qris"
                                        ? "Contoh: QRIS BCA / Gopay"
                                        : "Contoh: DP tunai diterima kasir B"
                            }
                            className="text-sm"
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>
                )}

                <div className="pt-2 border-t">
                    <CustomerSelector storeSlug={storeSlug}></CustomerSelector>
                </div>

                <Button
                    disabled={isPending}
                    size="lg"
                    className={`w-full font-bold text-base py-5 rounded-xl transition-all cursor-pointer ${
                        paymentStatus === "credit"
                            ? "bg-amber-600 hover:bg-amber-700 text-white"
                            : "bg-primary hover:opacity-90"
                    }`}
                    onClick={handleCheckoutSubmit}
                >
                    {isPending
                        ? "Memproses..."
                        : paymentStatus === "credit"
                          ? "Simpan Transaksi Cicilan"
                          : "Selesaikan & Cetak Nota"}
                </Button>
            </DialogContent>
        </Dialog>
    );
}
