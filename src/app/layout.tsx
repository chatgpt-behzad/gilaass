// مسیر: src/app/layout.tsx

import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import AblyProvider from "@/components/AblyProvider"; // ✅ ایمپورت کنید


import localFont from "next/font/local";

import Providers from "./Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";
import Script from "next/script";

// ایمپورت GoogleReCaptchaProvider را حذف می‌کنیم چون دیگر لازم نیست

const vazir = localFont({
  src: [
    {
      path: "../../public/fonts/Vazirmatn-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Vazirmatn-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-vazir",
});

export const metadata: Metadata = {
  title: "گیلاس | از نزدیک‌ترین‌ها بخر، بهترین‌ها رو ببر",
  description:
    "گیلاس، پلتفرمی برای خرید محصولات باکیفیت از فروشگاه‌های نزدیک شما. بهترین‌ها را با بهترین قیمت پیدا کنید.",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${vazir.variable} font-sans`}>
        <Providers>
           <AblyProvider> {/* ✅ اینجا اضافه کنید */}
            <Toaster position="top-center" reverseOrder={false} />
            <div className="relative flex min-h-screen flex-col">
              <Header />
              <main className="flex-1 pb-16 md:pb-0">{children}</main>
              <Footer />
            </div>
          </AblyProvider> {/* ✅ اینجا ببندید */}
        </Providers>

        {/* ===== شروع تغییر اصلی ===== */}
        {/* اسکریپت reCAPTCHA v3 را مستقیماً با کامپوننت Script اضافه می‌کنیم */}
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY}`}
          strategy="lazyOnload"
        />
        {/* ===== پایان تغییر اصلی ===== */}

        <Script
          src="https://upload-widget.cloudinary.com/global/all.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
