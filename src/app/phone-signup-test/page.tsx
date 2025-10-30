// مسیر: src/app/phone-signup-test/page.tsx
"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import Link from "next/link";

export default function PhoneSignupTestPage() {
  // State برای مدیریت مراحل: 1. ورود شماره  2. ورود کد
  const [step, setStep] = useState<"enterPhone" | "enterCode">("enterPhone");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  // تابع برای درخواست کد
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/phone-signup/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success(data.message);
      setStep("enterCode"); // برو به مرحله بعد
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  // تابع برای تایید کد و ثبت‌نام
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/phone-signup/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, code }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success(data.message);
      // اینجا می‌توانید کاربر را به صفحه ورود یا داشبورد هدایت کنید
      // router.push('/auth');
      alert("ثبت نام موفق! حالا می توانید از صفحه اصلی وارد شوید.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-bold text-red-600">
            گیلاس
          </Link>
          <h1 className="text-2xl font-bold text-gray-800 mt-4">
            ثبت نام با شماره موبایل (تست)
          </h1>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-xl border">
          {step === "enterPhone" ? (
            <form onSubmit={handleRequestCode} className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="block mb-2 text-sm font-bold text-gray-700"
                >
                  نام و نام خانوادگی
                </label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block mb-2 text-sm font-bold text-gray-700"
                >
                  شماره موبایل
                </label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                دریافت کد تایید
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-6">
              <p className="text-sm text-center text-gray-600">
                کد ۵ رقمی ارسال شده به شماره <strong>{phone}</strong> را وارد
                کنید.
              </p>
              <div>
                <label
                  htmlFor="code"
                  className="block mb-2 text-sm font-bold text-gray-700"
                >
                  کد تایید
                </label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  maxLength={5}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                تایید و ثبت نام نهایی
              </Button>
              <Button
                variant="link"
                size="sm"
                onClick={() => setStep("enterPhone")}
              >
                ویرایش شماره موبایل
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
