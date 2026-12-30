/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  trailingSlash: true,
  // Firebase OAuth callbacks must reach the helper without a slash redirect.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!project || !/^[a-z0-9-]+$/.test(project)) return [];
    return [{
      source: '/__/auth/:path*',
      destination: `https://${project}.firebaseapp.com/__/auth/:path*`,
    }];
  },
  reactStrictMode: false,
};

export default nextConfig;
