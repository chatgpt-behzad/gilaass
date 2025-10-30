// مسیر: src/app/api/auth/resend-verification/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";
import { z } from "zod";
import { randomUUID } from "crypto";

const requestSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "ایمیل نامعتبر است." },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    const user = await prisma.user.findUnique({ where: { email } });

    // اگر کاربر وجود نداشت یا از قبل تایید شده بود، پیام موفقیت‌آمیز عمومی برمی‌گردانیم
    if (!user || user.emailVerified) {
      return NextResponse.json({
        message:
          "اگر ایمیل در سیستم موجود باشد و نیاز به تایید داشته باشد، ایمیل مجدداً ارسال خواهد شد.",
      });
    }

    // یک توکن جدید می‌سازیم و ایمیل را ارسال می‌کنیم
    const newVerificationToken = randomUUID();
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerificationToken: newVerificationToken },
    });

    await sendVerificationEmail(
      user.email!,
      user.name || "کاربر گرامی",
      newVerificationToken
    );

    return NextResponse.json({
      message: "ایمیل فعال‌سازی مجدداً برای شما ارسال شد.",
    });
  } catch (error) {
    console.error("RESEND_VERIFICATION_ERROR", error);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}
