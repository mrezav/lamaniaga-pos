"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./LogoutButton";
import Image from "next/image";
import { ThemeToggle } from "./ThemeToggle";

export function OnboardingHeader() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        handleScroll(); // cek posisi awal saat mount
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <header
            className={cn(
                "sticky top-0 z-50 w-full transition-all duration-300",
                scrolled
                    ? "border-b border-transparent bg-transparent backdrop-blur-none pointer-events-none"
                    : "border-b border-border bg-background/80 backdrop-blur-md",
            )}
        >
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo kiri - menghilang saat scroll di mobile, tetap tampil di desktop */}
                <div
                    className={cn(
                        "flex items-center gap-2 transition-all duration-300",
                        scrolled
                            ? "opacity-0 -translate-x-2 pointer-events-none lg:opacity-100 lg:translate-x-0 lg:pointer-events-auto"
                            : "opacity-100 translate-x-0 pointer-events-auto",
                    )}
                >
                    <div
                        className={cn(
                            "relative w-40 sm:w-52 h-10 sm:h-12 rounded-lg overflow-hidden flex items-center justify-center transition-all duration-300 shrink-0",
                            scrolled && "drop-shadow-md",
                        )}
                    >
                        <Image
                            src="/images/logo-full-width.png"
                            alt="Logo Lamaniaga POS"
                            fill
                            sizes="(max-width: 640px) 160px, 208px"
                            className="object-contain object-left"
                            priority
                        />
                    </div>
                </div>

                {/* Tombol kanan - ikut menghilang saat scroll di semua layar */}
                <div
                    className={cn(
                        "flex items-center gap-4 transition-all duration-300",
                        scrolled
                            ? "opacity-0 translate-x-2 pointer-events-none"
                            : "opacity-100 translate-x-0 pointer-events-auto",
                    )}
                >
                    <ThemeToggle />
                    <LogoutButton />
                </div>
            </div>
        </header>
    );
}
