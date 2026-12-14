/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/services",
        destination: "/testing",
        permanent: true,
      },
      {
        source: "/services/:path*",
        destination: "/testing/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
