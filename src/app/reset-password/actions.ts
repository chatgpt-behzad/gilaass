// مسیر: src/app/reset-password/actions.ts
"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Schema برای اعتبارسنجی فرم تغییر رمز
const ResetPasswordSchema = z.object({
  token: z.string().min(1, "توکن نامعتبر است."),
  password: z
    .string()
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.")
    .refine((value) => /[!@#$%^&*(),.?":{}|<>]/.test(value), {
      message: "رمز عبور باید شامل حداقل یک کاراکتر خاص باشد.",
    }),
});

type ActionResult = {
  success: boolean;
  message: string;
};

// این تابع فقط رمز عبور را با استفاده از توکن تغییر می‌دهد
export async function resetPassword(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const validatedFields = ResetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.errors[0].message,
    };
  }

  const { token, password } = validatedFields.data;

  try {
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken || resetToken.expires < new Date()) {
      return {
        success: false,
        message: "لینک بازنشانی نامعتبر یا منقضی شده است.",
      };
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.delete({
        where: { token },
      }),
    ]);

    return {
      success: true,
      message: "رمز عبور شما با موفقیت تغییر کرد. اکنون می‌توانید وارد شوید.",
    };
  } catch (error) {
    console.error("RESET_PASSWORD_ACTION_ERROR", error);
    return {
      success: false,
      message: "خطای داخلی سرور در هنگام تغییر رمز عبور رخ داد.",
    };
  }
}
