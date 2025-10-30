// مسیر: src/app/api/auth/phone-signup/verify-code/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";

// ۱. Schema جدید برای اعتبارسنجی تمام اطلاعات دریافتی
const verifySchema = z.object({
  name: z.string().min(3, "نام باید حداقل ۳ کاراکتر باشد."),
  phone: z.string().regex(/^09\d{9}$/, "فرمت شماره موبایل صحیح نیست."),
  email: z.string().email("ایمیل معتبر نیست.").optional().or(z.literal("")),
  password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد."),
  code: z.string().length(5, "کد تایید باید ۵ رقم باشد."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // تمیز کردن شماره موبایل قبل از اعتبارسنجی
    if (body.phone) {
      body.phone = body.phone.replace(/\D/g, "");
    }

    const validation = verifySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }
    const { phone, code, name, password, email } = validation.data;

    // ۲. بررسی اعتبار کد تایید
    const verificationToken = await prisma.phoneVerificationToken.findUnique({
      where: { phone },
    });
    if (!verificationToken || verificationToken.expires < new Date()) {
      return NextResponse.json(
        { error: "کد تایید نامعتبر یا منقضی شده است." },
        { status: 400 }
      );
    }

    const isCodeValid = await bcrypt.compare(code, verificationToken.code);
    if (!isCodeValid) {
      return NextResponse.json(
        { error: "کد تایید وارد شده صحیح نیست." },
        { status: 400 }
      );
    }

    // ۳. هش کردن رمز عبور
    const hashedPassword = await bcrypt.hash(password, 12);

    // ۴. ایجاد کاربر جدید با تمام اطلاعات
    const newUser = await prisma.user.create({
      data: {
        name,
        mobileNumber: phone,
        // اگر ایمیل خالی بود، null ذخیره می‌کنیم
        email: email || null,
        password: hashedPassword,
      },
    });

    // ۵. حذف توکن استفاده شده
    await prisma.phoneVerificationToken.delete({ where: { phone } });

    return NextResponse.json({
      message: "ثبت‌نام شما با موفقیت انجام شد!",
      user: newUser,
    });
  } catch (error) {
    console.error("VERIFY_PHONE_CODE_ERROR", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      // این خطا یعنی فیلد unique (ایمیل یا موبایل) تکراری است
      return NextResponse.json(
        { error: "این شماره موبایل یا ایمیل قبلاً ثبت‌نام کرده است." },
        { status: 409 }
      );
    }

    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
