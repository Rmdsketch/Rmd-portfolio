/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Old CRA routes stay valid; only new URLs are added (/projects/[slug]).
  async redirects() {
    return [{ source: '/certificates', destination: '/about#certificates', permanent: false }];
  },
};

export default nextConfig;
