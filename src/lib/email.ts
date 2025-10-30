// مسیر: src/lib/email.ts

import { Resend } from "resend";
import { WelcomeEmail } from "../../emails/WelcomeEmail";
import { VerifyEmail } from "../../emails/VerifyEmail";
import { ResetPasswordEmail } from "../../emails/ResetPasswordEmail"; // ایمپورت قالب جدید

let resend: Resend | null = null;
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
} else {
  console.warn(
    "RESEND_API_KEY is not set. Email functionality will be disabled."
  );
}

const fromEmail = process.env.EMAIL_FROM;

/**
 * ارسال ایمیل خوشامدگویی به کاربر جدید
 */
export async function sendWelcomeEmail(to: string, name: string) {
  if (!resend || !fromEmail) {
    console.log(
      `Skipping welcome email to ${to} because email service is not configured.`
    );
    return Promise.resolve();
  }
  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject: `به گیلاس خوش آمدید، ${name}!`,
      react: WelcomeEmail({ name }),
    });
    if (error) {
      throw new Error(`Resend API Error: ${error.message}`);
    }
    console.log(
      `Welcome email sent successfully to ${to}. Message ID: ${data?.id}`
    );
    return data;
  } catch (error) {
    console.error("Caught an exception in sendWelcomeEmail:", error);
    throw error;
  }
}

/**
 * ارسال ایمیل حاوی لینک فعال‌سازی حساب کاربری
 */
export async function sendVerificationEmail(
  to: string,
  name: string,
  token: string
) {
  if (!resend || !fromEmail) {
    console.log(
      `Skipping verification email to ${to} because email service is not configured.`
    );
    return Promise.resolve();
  }

  const verificationLink = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/verify-email?token=${token}`;

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject: "حساب کاربری خود در گیلاس را فعال کنید",
      react: VerifyEmail({ name, verificationLink }),
    });

    if (error) {
      throw new Error(`Resend API Error: ${error.message}`);
    }

    console.log(`Verification email sent to ${to}. Message ID: ${data?.id}`);
    return data;
  } catch (error) {
    console.error("Caught an exception in sendVerificationEmail:", error);
    throw error;
  }
}

/**
 * ارسال ایمیل حاوی لینک بازنشانی رمز عبور
 */
export async function sendPasswordResetEmail(
  to: string,
  name: string,
  token: string
) {
  if (!resend || !fromEmail) {
    console.log(
      `Skipping password reset email to ${to} because email service is not configured.`
    );
    return Promise.resolve();
  }

  const resetLink = `${process.env.NEXT_PUBLIC_BASE_URL}/reset-password?token=${token}`;

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject: "بازنشانی رمز عبور حساب کاربری گیلاس",
      react: ResetPasswordEmail({ name, resetLink }),
    });

    if (error) {
      throw new Error(`Resend API Error: ${error.message}`);
    }

    console.log(`Password reset email sent to ${to}. Message ID: ${data?.id}`);
    return data;
  } catch (error) {
    console.error("Caught an exception in sendPasswordResetEmail:", error);
    throw error;
  }
}
