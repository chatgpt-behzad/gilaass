// مسیر: src/app/api/auth/phone-signup/request-code/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { sendSms } from "@/lib/sms";

const authBodyId = Number(process.env.MELIPAYAMAK_BODY_ID);

const requestSchema = z.object({
  name: z.string().min(3, "نام باید حداقل ۳ کاراکتر باشد."),
  phone: z.string().regex(/^09\d{9}$/, "فرمت شماره موبایل صحیح نیست."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = requestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }
    const { phone } = validation.data;

    const existingUser = await prisma.user.findUnique({
      where: { mobileNumber: phone },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "این شماره موبایل قبلاً ثبت‌نام کرده است." },
        { status: 409 }
      );
    }

    const code = Math.floor(10000 + Math.random() * 90000).toString();
    const hashedCode = await bcrypt.hash(code, 10);
    const expires = new Date(new Date().getTime() + 10 * 60 * 1000);

    await prisma.phoneVerificationToken.upsert({
      where: { phone },
      update: { code: hashedCode, expires },
      create: { phone, code: hashedCode, expires },
    });

    if (!authBodyId) {
      console.error(
        "Authentication SMS Body ID is not configured in .env file."
      );
      return NextResponse.json(
        { error: "پیکربندی سرور ناقص است." },
        { status: 500 }
      );
    }

    // ===== شروع اصلاح نهایی و قطعی =====
    // فراخوانی sendSms با ۳ آرگومان صحیح
    await sendSms(phone, authBodyId, [code]);
    // ===== پایان اصلاح نهایی و قطعی =====

    return NextResponse.json({
      message: "کد تایید با موفقیت برای شما ارسال شد.",
    });
  } catch (error) {
    console.error("REQUEST_PHONE_SIGNUP_CODE_ERROR", error);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
