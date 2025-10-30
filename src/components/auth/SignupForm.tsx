// مسیر: src/components/auth/SignupForm.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { signupSchema, type SignupFormValues } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export default function SignupForm() {
  const [step, setStep] = useState<"enterDetails" | "enterCode">(
    "enterDetails"
  );
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", phone: "", email: "", password: "" },
    mode: "onTouched",
  });

  // تابع برای درخواست کد تایید
  async function onRequestCode(values: SignupFormValues) {
    setIsSubmitting(true);
    try {
      // شماره موبایل را تمیز می‌کنیم تا فقط شامل اعداد باشد
      const sanitizedPhone = values.phone.replace(/\D/g, "");

      const response = await fetch("/api/auth/phone-signup/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name, phone: sanitizedPhone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success(data.message);
      setStep("enterCode");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  // تابع برای تایید کد و ثبت‌نام نهایی
  async function onVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    const values = form.getValues();
    try {
      // API صحیح را فراخوانی کرده و تمام اطلاعات را ارسال می‌کنیم
      const response = await fetch("/api/auth/phone-signup/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, code }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success(
        data.message + " اکنون می‌توانید با رمز عبور خود وارد شوید.",
        { duration: 5000 }
      );
      form.reset();
      setStep("enterDetails");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        ایجاد حساب کاربری
      </h2>

      {step === "enterDetails" ? (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onRequestCode)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام و نام خانوادگی</FormLabel>
                  <FormControl>
                    <Input placeholder="نام شما" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>شماره موبایل (اجباری)</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="09123456789" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ایمیل (اختیاری)</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="example@gmail.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>رمز عبور</FormLabel>
                  <FormControl>
                    <PasswordInput placeholder="********" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting && (
                <Loader2 className="ml-2 h-4 w-4 animate-spin" />
              )}
              ثبت‌نام و دریافت کد تایید
            </Button>
          </form>
        </Form>
      ) : (
        <form onSubmit={onVerifyCode} className="space-y-6">
          <p className="text-sm text-center text-gray-600">
            کد ۵ رقمی ارسال شده به <strong>{form.getValues("phone")}</strong> را
            وارد کنید.
          </p>
          <div>
            {/* اصلاح اصلی: استفاده از تگ label به جای FormLabel */}
            <label
              htmlFor="code"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 block mb-2"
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
            {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            تایید و ثبت نام نهایی
          </Button>
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setStep("enterDetails");
              setCode("");
            }}
          >
            ویرایش اطلاعات
          </Button>
        </form>
      )}
    </div>
  );
}
