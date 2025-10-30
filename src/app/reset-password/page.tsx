// مسیر: src/app/reset-password/page.tsx
"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { resetPassword } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
      تغییر رمز عبور
    </Button>
  );
}

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [state, formAction] = useFormState(resetPassword, {
    success: false,
    message: "",
  });
  const router = useRouter();

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        router.push("/auth"); // هدایت به صفحه ورود پس از موفقیت
      } else {
        toast.error(state.message);
      }
    }
  }, [state, router]);

  if (!token) {
    return (
      <div className="text-red-500 text-center">
        توکن بازنشانی نامعتبر است. لطفاً دوباره درخواست دهید.
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="token" value={token} />
      <div>
        <label
          htmlFor="password"
          className="block mb-2 text-sm font-bold text-gray-700"
        >
          رمز عبور جدید
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="حداقل ۸ کاراکتر با یک علامت خاص"
          required
          minLength={8}
        />
      </div>
      <SubmitButton />
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            تنظیم مجدد رمز عبور
          </h1>
          <p className="text-gray-600 mt-2">
            لطفاً رمز عبور جدید خود را وارد کنید.
          </p>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-xl border">
          <Suspense fallback={<div>در حال بررسی توکن...</div>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
        <div className="text-center mt-6">
          <Link href="/auth" className="text-sm text-blue-500 hover:underline">
            بازگشت به صفحه ورود
          </Link>
        </div>
      </div>
    </div>
  );
}
