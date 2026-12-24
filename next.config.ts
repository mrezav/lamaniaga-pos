import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    allowedDevOrigins: ["127.0.0.1"],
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
        },
    },
    devIndicators: false,
};

export default nextConfig;
