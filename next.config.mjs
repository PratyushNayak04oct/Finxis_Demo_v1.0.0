/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  // Allow LAN / phone / VM access during local demos (Next blocks cross-origin /_next assets by default).
  // Without this, JS never hydrates and the splash screen never dismisses.
  allowedDevOrigins: [
    "10.53.131.43",
    "127.0.0.1",
    "localhost",
    "*.local",
  ],
};

export default nextConfig;
