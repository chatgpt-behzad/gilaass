// مسیر: src/app/api/auth/signup/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod"; // ما از Zod برای اعتبارسنجی ساده‌تر در همین فایل استفاده می‌کنیم

// یک schema ساده فقط برای این API
const simpleSignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(3),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validation = simpleSignupSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }
    const { email, password, name } = validation.data;

    // بررسی وجود کاربر با ایمیل
    const existingUserByEmail = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
    if (existingUserByEmail) {
      return NextResponse.json(
        { error: "کاربری با این ایمیل از قبل وجود دارد." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email: email,
        name,
        password: hashedPassword,
        // چون این مسیر ایمیل تایید ارسال نمی‌کند، این فیلد را ست نمی‌کنیم
        // emailVerificationToken: verificationToken,
      },
    });

    // در این مسیر، کاربر مستقیما ساخته می‌شود و نیازی به ارسال ایمیل نیست
    return NextResponse.json({
      message: "ثبت‌نام با موفقیت انجام شد.",
      user: { id: user.id, name: user.name, email: user.email }, // فقط اطلاعات امن را برمی‌گردانیم
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    console.error("SIGNUP_API_ERROR:", errorMessage);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "ایمیل یا شماره موبایل وارد شده تکراری است." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "خطای داخلی سرور رخ داد. لطفاً با پشتیبانی تماس بگیرید." },
      { status: 500 }
    );
  }
}
