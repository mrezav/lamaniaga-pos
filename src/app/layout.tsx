import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import QueryProvider from "@/lib/react-query/QueryProvider";
import { Toaster } from "sonner";

export const viewport: Viewport = {
    themeColor: "#09090b", // Samakan dengan theme_color di manifest.ts
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
};

export const metadata: Metadata = {
    title: "Lamaniaga POS",
    description: "Aplikasi Point of Sale multi-tenant",
    appleWebApp: {
        capable: true,
        statusBarStyle: "default",
        title: "Kasir Toko",
    },
    icons: {
        apple: "/icons/icon-180.png", // Opsional, jika Anda membuat icon 180x180
    },
};

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

// export const metadata: Metadata = {
//     title: "Lamaniaga POS",
//     description: "Sistem POS modern untuk bisnis Anda.",
// };

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            style={{ colorScheme: "light" }}
            suppressHydrationWarning
        >
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased`}
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    enableSystem={false}
                    disableTransitionOnChange
                >
                    <QueryProvider>
                        <Toaster position="top-right" richColors closeButton />
                        {children}
                    </QueryProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
