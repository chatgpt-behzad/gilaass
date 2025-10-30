// مسیر: src/app/forgot-password/page.tsx
"use client";

// ۱. useEffect از اینجا حذف شد
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  requestPasswordReset,
  requestPasswordResetSms,
  verifyPasswordResetSms,
} from "./actions";

// Schema برای اعتبارسنجی فرم
const formSchema = z.object({
  identifier: z.string().min(1, "این فیلد الزامی است."),
});
type FormValues = z.infer<typeof formSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [method, setMethod] = useState<"email" | "sms">("email");
  const [step, setStep] = useState<"enterIdentifier" | "enterCode">(
    "enterIdentifier"
  );
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { identifier: "" },
  });

  // تابع برای ارسال فرم ایمیل
  const handleEmailSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("email", values.identifier);
    // Note: reCAPTCHA is removed from this flow for simplicity
    // If you add it back, make sure to handle it here.
    const result = await requestPasswordReset(
      { success: false, message: "" },
      formData
    );
    if (result.success) {
      toast.success(result.message);
      form.reset();
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  };

  // تابع برای درخواست کد SMS
  const handleSmsRequest = async (values: FormValues) => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("phone", values.identifier);
    const result = await requestPasswordResetSms(
      { success: false, message: "" },
      formData
    );
    if (result.success) {
      toast.success(result.message);
      setStep("enterCode");
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  };

  // تابع برای تایید کد SMS
  const handleCodeVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("phone", form.getValues("identifier"));
    formData.append("code", code);
    const result = await verifyPasswordResetSms(
      { success: false, message: "", token: null },
      formData
    );
    if (result.success && result.token) {
      toast.success(
        "کد با موفقیت تایید شد. در حال انتقال به صفحه تغییر رمز عبور..."
      );
      router.push(`/reset-password?token=${result.token}`);
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  };

  const onSubmit = method === "email" ? handleEmailSubmit : handleSmsRequest;

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">فراموشی رمز عبور</h1>
          <p className="text-gray-600 mt-2">
            {step === "enterCode"
              ? `کد ارسال شده به شماره ${form.getValues(
                  "identifier"
                )} را وارد کنید.`
              : "روش بازنشانی را انتخاب و اطلاعات را وارد کنید."}
          </p>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-xl border">
          {step === "enterIdentifier" && (
            <div className="flex border-b-2 border-gray-200 mb-6">
              <button
                onClick={() => {
                  setMethod("email");
                  form.reset();
                }}
                className={`flex-1 p-2 font-semibold transition-colors ${
                  method === "email"
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground"
                }`}
              >
                با ایمیل
              </button>
              <button
                onClick={() => {
                  setMethod("sms");
                  form.reset();
                }}
                className={`flex-1 p-2 font-semibold transition-colors ${
                  method === "sms"
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground"
                }`}
              >
                با پیامک
              </button>
            </div>
          )}

          {step === "enterIdentifier" ? (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="identifier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {method === "email" ? "ایمیل" : "شماره موبایل"}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={
                            method === "email"
                              ? "example@email.com"
                              : "09123456789"
                          }
                          type={method === "email" ? "email" : "tel"}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting && (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  )}
                  ارسال کد / لینک بازنشانی
                </Button>
              </form>
            </Form>
          ) : (
            <form onSubmit={handleCodeVerify} className="space-y-6">
              <div>
                <label
                  htmlFor="code"
                  className="block mb-2 text-sm font-medium text-gray-900"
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
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                )}
                تایید کد
              </Button>
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setStep("enterIdentifier");
                  setCode("");
                }}
              >
                ویرایش شماره موبایل
              </Button>
            </form>
          )}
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
