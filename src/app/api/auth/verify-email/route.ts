// مسیر: src/app/api/auth/verify-email/route.ts

import { prisma } from "@/lib/prisma";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://gilaass.ir";

  if (!token) {
    return NextResponse.redirect(
      new URL("/auth?error=VerificationFailed", baseUrl)
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { emailVerificationToken: token },
    });

    if (!user) {
      return NextResponse.redirect(
        new URL("/auth?error=InvalidToken", baseUrl)
      );
    }

    // ===== شروع تغییرات اصلی =====
    // ما هر دو فیلد را در یک عملیات آپدیت می‌کنیم
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        // توکن را پس از استفاده، حتماً پاک می‌کنیم
        emailVerificationToken: null,
      },
    });
    // ===== پایان تغییرات اصلی =====

    return NextResponse.redirect(new URL("/auth?verified=true", baseUrl));
  } catch (error) {
    console.error("EMAIL_VERIFICATION_ERROR", error);
    return NextResponse.redirect(new URL("/auth?error=ServerError", baseUrl));
  }
}
