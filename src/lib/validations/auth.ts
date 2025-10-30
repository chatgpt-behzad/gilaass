// مسیر: src/lib/validations/auth.ts

import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(3, { message: "نام باید حداقل ۳ کاراکتر باشد." }),

  // شماره موبایل حالا اجباری است
  phone: z.string().regex(/^09\d{9}$/, {
    message: "فرمت شماره موبایل صحیح نیست. (مثال: 09123456789)",
  }),

  // ایمیل حالا اختیاری است، اما اگر وارد شود باید فرمت صحیح داشته باشد
  email: z
    .string()
    .email({ message: "لطفاً یک ایمیل معتبر وارد کنید." })
    .optional()
    .or(z.literal("")), // اجازه می‌دهد که فیلد خالی هم باشد

  // پسورد همچنان اجباری و با همان قوانین قبلی است
  password: z
    .string()
    .min(8, { message: "رمز عبور باید حداقل ۸ کاراکتر باشد." })
    .regex(/[A-Z]/, {
      message: "رمز عبور باید شامل حداقل یک حرف بزرگ انگلیسی باشد.",
    })
    .regex(/[a-z]/, {
      message: "رمز عبور باید شامل حداقل یک حرف کوچک انگلیسی باشد.",
    })
    .regex(/[0-9]/, { message: "رمز عبور باید شامل حداقل یک عدد باشد." })
    .regex(/[^A-Za-z0-9]/, {
      message: "رمز عبور باید شامل حداقل یک کاراکتر خاص باشد.",
    }),

  // recaptchaToken دیگر برای ثبت‌نام لازم نیست چون از تایید پیامکی استفاده می‌کنیم
});

export type SignupFormValues = z.infer<typeof signupSchema>;
