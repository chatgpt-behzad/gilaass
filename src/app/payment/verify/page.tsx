// مسیر: src/app/payment/verify/page.tsx

"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// کامپوننت اصلی که منطق تایید پرداخت را در خود دارد
function VerificationComponent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"verifying" | "success" | "failed">(
    "verifying"
  );
  const [message, setMessage] = useState("در حال بررسی و تایید پرداخت...");
  const [refId, setRefId] = useState<string | null>(null);

  useEffect(() => {
    // گرفتن پارامترها از URL بازگشتی درگاه پرداخت
    const authority = searchParams.get("Authority");
    const paymentStatus = searchParams.get("Status");

    // اگر پارامترهای لازم وجود نداشت، عملیات ناموفق است
    if (!authority || !paymentStatus) {
      setStatus("failed");
      setMessage("اطلاعات بازگشتی از درگاه پرداخت نامعتبر است.");
      return;
    }

    const verifyPayment = async () => {
      try {
        const response = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ authority, status: paymentStatus }),
        });

        const data = await response.json();

        if (response.ok) {
          setStatus("success");
          setMessage("پرداخت شما با موفقیت تایید شد!");
          setRefId(data.refId);
        } else {
          // اگر API خطایی برگرداند، آن را نمایش می‌دهیم
          throw new Error(data.error || "تایید پرداخت با خطا مواجه شد.");
        }
      } catch (error) {
        setStatus("failed");
        setMessage((error as Error).message);
      }
    };

    verifyPayment();
  }, [searchParams]);

  return (
    <div
      dir="rtl"
      className="bg-gray-50 min-h-screen flex justify-center items-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-center space-y-6">
        {status === "verifying" && (
          <Loader2 className="w-16 h-16 text-gray-400 mx-auto animate-spin" />
        )}
        {status === "success" && (
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
        )}
        {status === "failed" && (
          <XCircle className="w-16 h-16 text-red-500 mx-auto" />
        )}

        <p className="text-xl font-semibold text-gray-800">{message}</p>

        {status === "success" && refId && (
          <div className="text-sm text-gray-600">
            <p>کد پیگیری شما:</p>
            <p className="font-mono bg-gray-100 p-2 rounded-md inline-block mt-1 tracking-wider">
              {refId}
            </p>
          </div>
        )}

        {status !== "verifying" && (
          <Button asChild className="w-full">
            <Link href="/dashboard?view=my-orders">بازگشت به سفارش‌های من</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

// استفاده از Suspense برای اینکه useSearchParams در سمت کلاینت کار کند
export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-screen">
          در حال بارگذاری...
        </div>
      }
    >
      <VerificationComponent />
    </Suspense>
  );
}
