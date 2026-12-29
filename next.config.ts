import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    allowedDevOrigins: ["127.0.0.1", "192.168.1.6"],
    turbopack: {},
    images: {
        remotePatterns: [
            {
                protocol: "http",
                hostname: "127.0.0.1",
                port: "54321",
                pathname: "/storage/v1/object/public/**",
            },
        ],
    },
    experimental: {
        serverActions: {
            bodySizeLimit: "12mb",
            allowedOrigins: ["localhost:3000", "192.168.1.6:3000"],
        },
    },
    devIndicators: false,
};

export default nextConfig;
