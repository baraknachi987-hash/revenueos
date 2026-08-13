import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      // Map '@' to project root
      '@': './',
      // Map '@/components' to './app/components'
      '@/components': './app/components',
      // Map '@/app' to './app'
      '@/app': './app',
      // Map '@/lib' to './lib'
      '@/lib': './lib',
    },
  },
};

export default nextConfig;