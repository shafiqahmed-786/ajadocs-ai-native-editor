/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@libsql/client", "bcryptjs", "jsonwebtoken", "mammoth"],
  },
};

module.exports = nextConfig;
