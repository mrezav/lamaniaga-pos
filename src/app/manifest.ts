import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Lamaniaga POS", // Ganti dengan nama lengkap aplikasi
        short_name: "Kasir Toko", // Nama pendek di bawah icon Home Screen
        description: "Aplikasi Point of Sale multi-tenant",
        start_url: "/stores", // Halaman awal saat dibuka dari icon
        scope: "/",
        display: "standalone", // Tampil fullscreen tanpa address bar browser
        orientation: "any", // Atau "portrait" jika fokus mobile
        background_color: "#ffffff", // Warna splash screen saat app loading
        theme_color: "#09090b", // Warna status bar / title bar (sesuaikan brand)
        icons: [
            {
                src: "/icons/icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icons/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
            {
                src: "/icons/icon-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
        screenshots: [
            {
                src: "/screenshots/desktop.png",
                sizes: "1280x720",
                type: "image/png",
                form_factor: "wide",
                label: "Tampilan Desktop Lamaniaga POS",
            },
            {
                src: "/screenshots/mobile.png",
                sizes: "390x844",
                type: "image/png",
                form_factor: "narrow",
                label: "Tampilan Mobile Lamaniaga POS",
            },
        ],
    };
}
