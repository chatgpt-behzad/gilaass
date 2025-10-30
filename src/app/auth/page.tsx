// src/app/auth/page.tsx

import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function AuthPage() {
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

      {/* ===== شروع تغییرات اصلی: اصلاح ساختار گرید و جداکننده ===== */}
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          {/* استفاده از flex برای چیدمان دسکتاپ */}
          <div className="flex flex-col md:flex-row md:gap-x-12 items-start">
            {/* ستون سمت راست: فرم ثبت‌نام */}
            <div className="w-full md:w-1/2">
              <SignupForm />
            </div>

            {/* جداکننده عمودی/افقی */}
            <div className="relative w-full md:w-auto my-12 md:my-0 md:h-auto md:self-stretch">
              {/* خط افقی برای موبایل */}
              <div className="absolute inset-0 flex items-center md:hidden">
                <span className="w-full border-t"></span>
              </div>
              {/* خط عمودی برای دسکتاپ */}
              <div className="hidden md:flex justify-center items-center h-full">
                <div className="h-full border-l"></div>
              </div>
              {/* متن "یا" */}
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-muted-foreground">یا</span>
              </div>
            </div>

            {/* ستون سمت چپ: فرم ورود */}
            <div className="w-full md:w-1/2">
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
      {/* ===== پایان تغییرات اصلی ===== */}
    </div>
  );
}
