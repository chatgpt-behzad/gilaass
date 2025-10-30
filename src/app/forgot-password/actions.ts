// مسیر: src/app/forgot-password/actions.ts
"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
import { sendPasswordResetEmail } from "@/lib/email";
import { sendSms } from "@/lib/sms";
import bcrypt from "bcryptjs";

const EmailSchema = z
  .string()
  .email({ message: "لطفاً یک ایمیل معتبر وارد کنید." });
const PhoneSchema = z
  .string()
  .regex(/^09\d{9}$/, "فرمت شماره موبایل صحیح نیست.");
const CodeSchema = z.string().length(5, "کد تایید باید ۵ رقم باشد.");

type ActionResult = { success: boolean; message: string };
type VerifySmsResult = {
  success: boolean;
  message: string;
  token: string | null;
};

const authBodyId = Number(process.env.MELIPAYAMAK_BODY_ID);

export async function requestPasswordReset(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const email = formData.get("email") as string;
  const validation = EmailSchema.safeParse(email);
  if (!validation.success)
    return { success: false, message: validation.error.errors[0].message };

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && user.email) {
      const token = randomUUID();
      const expires = new Date(new Date().getTime() + 3600 * 1000);
      await prisma.passwordResetToken.create({
        data: { userId: user.id, token, expires },
      });
      await sendPasswordResetEmail(
        user.email,
        user.name || "کاربر گرامی",
        token
      );
    }
    return {
      success: true,
      message:
        "اگر ایمیل شما در سیستم موجود باشد، لینک بازنشانی برایتان ارسال خواهد شد.",
    };
  } catch (error) {
    console.error("REQUEST_PASSWORD_RESET_ERROR", error);
    return { success: false, message: "خطای داخلی سرور رخ داد." };
  }
}

export async function requestPasswordResetSms(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const phone = formData.get("phone") as string;
  const validation = PhoneSchema.safeParse(phone);
  if (!validation.success)
    return { success: false, message: validation.error.errors[0].message };

  try {
    const user = await prisma.user.findUnique({
      where: { mobileNumber: phone },
    });
    if (user) {
      const code = Math.floor(10000 + Math.random() * 90000).toString();
      const hashedCode = await bcrypt.hash(code, 10);
      const expires = new Date(new Date().getTime() + 10 * 60 * 1000);
      await prisma.phoneVerificationToken.upsert({
        where: { phone },
        update: { code: hashedCode, expires },
        create: { phone, code: hashedCode, expires },
      });
      if (!authBodyId) {
        console.error("Auth SMS Body ID not configured.");
        return { success: false, message: "پیکربندی سرور ناقص است." };
      }
      // فراخوانی صحیح با ۳ آرگومان
      await sendSms(phone, authBodyId, [code]);
    }
    return {
      success: true,
      message:
        "اگر شماره شما در سیستم موجود باشد، کد بازنشانی برایتان ارسال خواهد شد.",
    };
  } catch (error) {
    console.error("REQUEST_PASSWORD_RESET_SMS_ERROR", error);
    return { success: false, message: "خطای داخلی سرور در ارسال پیامک." };
  }
}

export async function verifyPasswordResetSms(
  _prevState: VerifySmsResult,
  formData: FormData
): Promise<VerifySmsResult> {
  const phone = formData.get("phone") as string;
  const code = formData.get("code") as string;
  const phoneValidation = PhoneSchema.safeParse(phone);
  if (!phoneValidation.success)
    return {
      success: false,
      message: phoneValidation.error.errors[0].message,
      token: null,
    };
  const codeValidation = CodeSchema.safeParse(code);
  if (!codeValidation.success)
    return {
      success: false,
      message: codeValidation.error.errors[0].message,
      token: null,
    };

  try {
    const verificationToken = await prisma.phoneVerificationToken.findUnique({
      where: { phone },
    });
    if (!verificationToken || verificationToken.expires < new Date())
      return {
        success: false,
        message: "کد تایید نامعتبر یا منقضی شده است.",
        token: null,
      };
    const isCodeValid = await bcrypt.compare(code, verificationToken.code);
    if (!isCodeValid)
      return { success: false, message: "کد وارد شده صحیح نیست.", token: null };
    const user = await prisma.user.findUnique({
      where: { mobileNumber: phone },
    });
    if (!user)
      return {
        success: false,
        message: "کاربری با این شماره یافت نشد.",
        token: null,
      };

    const finalToken = randomUUID();
    const expires = new Date(new Date().getTime() + 3600 * 1000);

    await prisma.$transaction([
      prisma.phoneVerificationToken.delete({ where: { phone } }),
      prisma.passwordResetToken.create({
        data: { userId: user.id, token: finalToken, expires },
      }),
    ]);

    return {
      success: true,
      message: "کد با موفقیت تایید شد.",
      token: finalToken,
    };
  } catch (error) {
    console.error("VERIFY_PASSWORD_RESET_SMS_ERROR", error);
    return { success: false, message: "خطای داخلی سرور.", token: null };
  }
}
