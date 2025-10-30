// مسیر: src/components/auth/LoginForm.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, { message: "لطفاً ایمیل یا شماره موبایل را وارد کنید." }),
  password: z.string().optional(),
  code: z.string().optional(),
});
type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loginMethod, setLoginMethod] = useState<"password" | "sms">(
    "password"
  );
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "", code: "" },
    mode: "onTouched",
  });

  const onRequestCode = async () => {
    const isIdentifierValid = await form.trigger("identifier");
    if (!isIdentifierValid) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/phone-login/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.getValues("identifier") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      toast.success(data.message);
      setCodeSent(true);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ===== شروع تغییر اصلی و کلیدی =====
  async function onSubmit(values: LoginFormValues) {
    setIsSubmitting(true);

    let result;

    if (loginMethod === "password") {
      // فقط اطلاعات مربوط به لاگین با رمز را ارسال می‌کنیم
      result = await signIn("credentials", {
        identifier: values.identifier,
        password: values.password,
        redirect: false,
      });
    } else {
      // فقط اطلاعات مربوط به لاگین با کد را ارسال می‌کنیم
      result = await signIn("credentials", {
        identifier: values.identifier,
        code: values.code,
        redirect: false,
      });
    }

    if (result?.error) {
      const errorMessage =
        result.error === "CredentialsSignin"
          ? loginMethod === "password"
            ? "نام کاربری یا رمز عبور اشتباه است."
            : "کد وارد شده صحیح نیست یا منقضی شده است."
          : result.error;
      toast.error(errorMessage);
    } else if (result?.ok) {
      toast.success("شما با موفقیت وارد شدید!");
      // به جای رفرش کامل، از push استفاده می‌کنیم تا تجربه کاربری بهتر باشد
      router.push(searchParams.get("callbackUrl") || "/dashboard");
    }

    setIsSubmitting(false);
  }
  // ===== پایان تغییر اصلی =====

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        ورود به حساب کاربری
      </h2>
      {searchParams.get("verified") === "true" && (
        <div className="p-3 mb-4 text-green-700 bg-green-100 rounded-md text-center">
          ایمیل شما با موفقیت تایید شد!
        </div>
      )}
      <div className="flex border-b-2 border-gray-200 mb-4">
        <button
          onClick={() => {
            setLoginMethod("password");
            setCodeSent(false);
            form.reset();
          }}
          className={`flex-1 p-2 font-semibold transition-colors ${
            loginMethod === "password"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground"
          }`}
        >
          ورود با رمز عبور
        </button>
        <button
          onClick={() => {
            setLoginMethod("sms");
            setCodeSent(false);
            form.reset();
          }}
          className={`flex-1 p-2 font-semibold transition-colors ${
            loginMethod === "sms"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground"
          }`}
        >
          ورود با پیامک
        </button>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {loginMethod === "password" ? (
            <>
              <FormField
                control={form.control}
                name="identifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ایمیل یا شماره موبایل</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                      <PasswordInput {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting && (
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                )}{" "}
                ورود
              </Button>
              <div className="text-center">
                <Link
                  href="/forgot-password"
                  className="text-sm text-blue-500 hover:underline"
                >
                  فراموشی رمز عبور
                </Link>
              </div>
            </>
          ) : (
            <>
              <FormField
                control={form.control}
                name="identifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>شماره موبایل</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="09123456789"
                        {...field}
                        disabled={codeSent}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {codeSent && (
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>کد ورود</FormLabel>
                      <FormControl>
                        <Input {...field} maxLength={5} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {codeSent ? (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting && (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  )}{" "}
                  ورود نهایی
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={onRequestCode}
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting && (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  )}{" "}
                  دریافت کد
                </Button>
              )}
              {codeSent && (
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    setCodeSent(false);
                    form.setValue("code", "");
                  }}
                >
                  ارسال مجدد یا ویرایش شماره
                </Button>
              )}
            </>
          )}
        </form>
      </Form>
    </div>
  );
}
