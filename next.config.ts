import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return [{
      source: '/:path*',
      has: [{ type: 'host', value: 'www.zahidadmission-care.com' }],
      destination: 'https://zahidadmission-care.com/:path*',
      permanent: true,
    }];
  },
  async headers() {
    const noStore = [
      { key: 'Cache-Control', value: 'no-store, max-age=0' },
      { key: 'CDN-Cache-Control', value: 'no-store' },
      { key: 'Surrogate-Control', value: 'no-store' },
    ];
    return [
      ...['/login', '/forgot-password', '/reset-password', '/set-password', '/register']
        .map((source) => ({ source, headers: noStore })),
      ...['/sw.js', '/push-sw.js'].map((source) => ({
        source,
        headers: [
          ...noStore,
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      })),
    ];
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  experimental: {
    // Limits the number of workers to reduce memory usage during builds (prevents OOM on Coolify)
    cpus: 1,
    workerThreads: false,
  }
};

export default nextConfig;
