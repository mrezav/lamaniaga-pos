"use client";

import { useState } from "react";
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
import { Wallet, Landmark } from "lucide-react";
import { toast } from "sonner";
import { useCheckoutMutation } from "@/features/transaction/hooks/use-checkout";
import { ProfileRow } from "@/db/schema";
import { useStoreSettings } from "@/features/store/hooks/use-store-settings";

interface PaymentModalProps {
    profile: ProfileRow;
    storeSlug: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function PaymentModal({
    profile,
    storeSlug,
    isOpen,
    onOpenChange,
}: PaymentModalProps) {
    const { cart, getTotals, clearCart, setSheetOpen } = useCartStore();
    const { data: settingsData } = useStoreSettings(storeSlug);
    const settings = settingsData?.settings;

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
        taxEnabled: settings?.taxEnabled ?? false,
        taxRate: settings?.taxRate ?? 0,
        serviceChargeEnabled: settings?.serviceChargeEnabled ?? false,
        serviceChargeRate: settings?.serviceChargeRate ?? 0,
        roundingMode: settings?.roundingMode ?? "none",
    });

    const [paymentStatus, setPaymentStatus] = useState<"cash" | "credit">(
        "cash",
    );
    const [cashAmount, setCashAmount] = useState<number>(0);

    function handlePaymentStatus(val: "cash" | "credit") {
        setPaymentStatus(val);
        setCashAmount(0);
    }

    const cashBack = cashAmount > grandTotal ? cashAmount - grandTotal : 0;
    const remainingDebt = grandTotal > cashAmount ? grandTotal - cashAmount : 0;

    const { mutateAsync: checkout, isPending } = useCheckoutMutation(storeSlug);

    const handleCheckoutSubmit = async () => {
        if (cart.length === 0) {
            toast.error("Keranjang masih kosong");
            return;
        }

        const isInstallment = paymentStatus === "credit";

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
                cart,
                isInstallment,
                paymentMethod: "cash",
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
            setSheetOpen(false);
            onOpenChange(false);
        } catch (error) {
            console.error(error);
        }
    };

    function handleOpenChange(open: boolean) {
        if (!open) {
            handlePaymentStatus("cash");
        }
        onOpenChange(open);
    }

    function handlePass() {
        setCashAmount(grandTotal);
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md rounded-xl p-6">
                <DialogHeader>
                    <DialogTitle className="text-center text-muted-foreground font-medium text-sm uppercase tracking-wider">
                        Konfirmasi Pembayaran
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Pilih status pembayaran dan masukkan nominal uang yang
                        diterima
                    </DialogDescription>
                </DialogHeader>

                <div className="text-center py-2">
                    <span className="text-xs text-muted-foreground">
                        TOTAL TAGIHAN
                    </span>
                    <h2 className="text-4xl font-black text-emerald-500 mt-0.5 tabular-nums">
                        Rp {grandTotal.toLocaleString("id-ID")}
                    </h2>
                    {/* {(discountAmount > 0 ||
                        serviceChargeAmount > 0 ||
                        taxAmount > 0 ||
                        roundingAmount !== 0) && (
                        <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                            Subtotal Rp {subTotal.toLocaleString("id-ID")}
                            {discountAmount > 0 &&
                                ` • Diskon -Rp ${discountAmount.toLocaleString("id-ID")}`}
                            {serviceChargeAmount > 0 &&
                                ` • Service Rp ${serviceChargeAmount.toLocaleString("id-ID")}`}
                            {taxAmount > 0 &&
                                ` • ${settings?.taxName ?? "Pajak"} Rp ${taxAmount.toLocaleString("id-ID")}`}
                            {roundingAmount !== 0 &&
                                ` • Pembulatan ${roundingAmount > 0 ? "+" : "-"}Rp ${Math.abs(roundingAmount).toLocaleString("id-ID")}`}
                        </p>
                    )} */}
                </div>

                <div className="space-y-2">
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
                                (Credit)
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
                                        className="cursor-pointer"
                                        size="xs"
                                        variant="secondary"
                                        onClick={handlePass}
                                    >
                                        Uang pas
                                    </Button>
                                </div>
                                <Input
                                    id="cash-input"
                                    type="number"
                                    value={cashAmount === 0 ? "" : cashAmount}
                                    placeholder="Masukkan nominal..."
                                    className="text-lg font-bold py-5"
                                    onChange={(e) =>
                                        setCashAmount(
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                />
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t">
                                <span className="text-xs font-medium text-muted-foreground">
                                    Kembalian:
                                </span>
                                <span
                                    className={`text-lg font-black tabular-nums ${cashBack >= 0 ? "text-emerald-500" : "text-destructive"}`}
                                >
                                    Rp {cashBack.toLocaleString("id-ID")}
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
                                    value={cashAmount === 0 ? "" : cashAmount}
                                    placeholder="Ketik 0 jika tanpa DP..."
                                    className="text-lg font-bold py-5 text-amber-600 focus-visible:ring-amber-500"
                                    onChange={(e) =>
                                        setCashAmount(
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                />
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t">
                                <span className="text-xs font-medium text-muted-foreground">
                                    Sisa Piutang:
                                </span>
                                <span className="text-lg font-black text-amber-600 tabular-nums">
                                    Rp {remainingDebt.toLocaleString("id-ID")}
                                </span>
                            </div>
                        </div>
                    )}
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
