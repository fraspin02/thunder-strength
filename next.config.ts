import type { NextConfig } from "next";

// Su GitHub Pages il sito vive sotto /<nome-repo>: il workflow imposta NEXT_PUBLIC_BASE_PATH.
// In locale resta vuoto e il sito gira alla radice.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  trailingSlash: true,
  images: {
    // Export statico: niente ottimizzazione server, il loader aggiunge solo il basePath
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
};

export default nextConfig;
