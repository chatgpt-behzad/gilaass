// src/app/auth/page.tsx

import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function AuthPage() {
  // اگر کاربر از قبل وارد شده باشد، او را به داشبورد هدایت کن
  const session = await getServerSession(authOptions);
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4"
    >
      <div className="text-center mb-8">
        <Link
          href="/"
          className="text-3xl font-bold text-red-600 hover:text-red-700 transition-colors"
        >
          گیلاس
        </Link>
        <p className="text-gray-600 mt-2">
          از نزدیک‌ترین‌ها بخر، بهترین‌ها رو ببر
        </p>
      </div>

      <div className="w-full max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-16 items-start">
            {/* ستون سمت راست: فرم ثبت‌نام */}
            <div className="w-full">
              <SignupForm />
            </div>

            {/* جداکننده عمودی برای نمایش در دسکتاپ */}
            <div className="hidden md:flex justify-center items-center h-full">
              <div className="h-full border-l border-gray-200"></div>
            </div>

            {/* ستون سمت چپ: فرم ورود */}
            <div className="w-full mt-12 md:mt-0">
              <LoginForm />
            </div>
          </div>
        </div>
        <p className="text-center text-gray-500 text-xs mt-6">
          با ورود یا ثبت‌نام، شما{" "}
          <Link
            href="/terms-of-service"
            className="text-blue-500 hover:underline"
          >
            شرایط خدمات
          </Link>{" "}
          و{" "}
          <Link
            href="/privacy-policy"
            className="text-blue-500 hover:underline"
          >
            سیاست حفظ حریم خصوصی
          </Link>{" "}
          ما را می‌پذیرید.
        </p>
      </div>
    </div>
  );
}
