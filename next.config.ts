import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // ۱. پیکربندی برای Cloudinary (از قبل وجود داشت)
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**", // اجازه دسترسی به تمام مسیرهای این هاست‌نیم
      },
      // ۲. پیکربندی جدید برای اینماد (این بخش اضافه شده است)
      {
        protocol: "https",
        hostname: "trustseal.enamad.ir",
        port: "",
        pathname: "/**", // اجازه دسترسی به تمام مسیرهای این هاست‌نیم
      },
    ],
  },
};

export default nextConfig;
