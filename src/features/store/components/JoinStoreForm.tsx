"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { joinStoreSchema, type JoinStoreInput } from "../schemas/join-schema";
import { Button } from "@/components/ui/button";
import { Users, Loader2 } from "lucide-react";
import { useStoreMutation } from "../hooks/use-store-mutation";

interface JoinStoreFormProps {
    userId: string;
}

export function JoinStoreForm({ userId }: JoinStoreFormProps) {
    const { joinStoreMutate, isJoining } = useStoreMutation();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<JoinStoreInput>({
        resolver: zodResolver(joinStoreSchema),
        defaultValues: {
            joinCode: "",
        },
    });

    async function onSubmit(data: JoinStoreInput) {
        const response = await joinStoreMutate(data);
        if (response.success) {
            reset();
        }
    }

    return (
        <div className="group relative bg-card text-card-foreground p-6 sm:p-8 rounded-3xl border border-border shadow-sm hover:shadow-xl hover:border-emerald-500/40 dark:hover:border-emerald-400/40 transition-all duration-300 flex flex-col items-center text-center animate-in fade-in slide-in-from-right-4 duration-700">
            {/* Icon Container */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 mb-6 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl sm:rounded-3xl flex items-center justify-center ring-1 ring-emerald-500/20 group-hover:scale-105 group-hover:bg-emerald-500/15 transition-all duration-300">
                <Users className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            {/* Title & Description */}
            <div className="space-y-2 w-full mb-8">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    Bergabung Ke Toko
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-sm mx-auto">
                    Gunakan kode akses untuk bergabung dengan toko yang sudah
                    ada.
                </p>
            </div>

            {/* Form */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="w-full space-y-4 mt-auto"
            >
                <div className="space-y-1.5 text-left">
                    <input
                        type="text"
                        id="joinCode"
                        disabled={isJoining}
                        className={`w-full px-4 h-12 sm:h-14 border rounded-2xl outline-none transition-all bg-background text-foreground placeholder:text-muted-foreground/70 text-center font-mono text-base sm:text-lg tracking-widest uppercase focus:ring-2 focus:border-transparent disabled:opacity-60 disabled:cursor-not-allowed ${
                            errors.joinCode
                                ? "border-destructive focus:ring-destructive/40"
                                : "border-input focus:ring-emerald-500/40 dark:focus:ring-emerald-400/40"
                        }`}
                        placeholder="KODE-TOKO"
                        {...register("joinCode")}
                    />
                    {errors.joinCode && (
                        <p className="text-xs text-destructive font-medium px-2 text-center">
                            {errors.joinCode.message}
                        </p>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={isJoining}
                    className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 shadow-lg shadow-emerald-500/20 dark:shadow-none transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-2"
                >
                    {isJoining ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Memproses...</span>
                        </>
                    ) : (
                        <span>Bergabung</span>
                    )}
                </Button>
            </form>
        </div>
    );
}
