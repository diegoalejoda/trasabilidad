/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  // El typecheck (tsc) corre aparte y bloquea errores reales; ESLint no detiene el build.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
