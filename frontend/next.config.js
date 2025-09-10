/** @type {import('next').NextConfig} */
const nextConfig = {
  // allow dev server access from cloud workstations domains
  // scheme is not included in allowed origins
  allowedDevOrigins: ['*.cloudworkstations.dev'],
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
};

module.exports = nextConfig;
