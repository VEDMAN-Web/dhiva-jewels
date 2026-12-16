import type { NextConfig } from 'next';

const api = process.env.API_URL ?? 'http://localhost:4000';

const config: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: import.meta.dirname,
  poweredByHeader: false,
  reactStrictMode: true,
  rewrites: async () => [
    { source: '/backend/:path*', destination: `${api}/:path*` },
    { source: '/media/:path*', destination: `${api}/media/:path*` },
  ],
};
export default config;
