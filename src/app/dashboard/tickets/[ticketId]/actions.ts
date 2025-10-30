// مسیر: src/app/dashboard/tickets/[ticketId]/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const replySchema = z.object({
  content: z.string().min(1, "پاسخ نمی‌تواند خالی باشد."),
  ticketId: z.string(),
});

type ActionResult = {
  success: boolean;
  message: string;
};

// Define a more specific type for prevState if possible, or use unknown
export async function postUserReply(
  _prevState: unknown, // prevState is not used but required by useFormState
  formData: FormData
): Promise<ActionResult> {
  // ۱. بررسی احراز هویت کاربر
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  // ۲. اعتبارسنجی ورودی‌ها
  const validatedFields = replySchema.safeParse({
    content: formData.get("content"),
    ticketId: formData.get("ticketId"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.errors[0].message,
    };
  }

  const { content, ticketId } = validatedFields.data;

  try {
    // ۳. اطمینان از اینکه تیکت متعلق به همین کاربر است
    const ticket = await prisma.ticket.findFirst({
      where: {
        id: ticketId,
        userId: session.user.id,
      },
    });

    if (!ticket) {
      return {
        success: false,
        message: "تیکت یافت نشد یا شما به آن دسترسی ندارید.",
      };
    }

    // ۴. اگر تیکت بسته شده باشد، اجازه پاسخ نده
    if (ticket.status === "CLOSED") {
      return {
        success: false,
        message: "این تیکت بسته شده است و امکان ارسال پیام وجود ندارد.",
      };
    }

    // ۵. پیام جدید را ثبت کن و وضعیت تیکت را به "باز" (OPEN) تغییر بده
    // چون کاربر پاسخ داده و دوباره منتظر جواب پشتیبان است
    await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status: "OPEN", // وضعیت به "باز" برمی‌گردد
        updatedAt: new Date(),
        messages: {
          create: {
            content,
            senderId: session.user.id,
          },
        },
      },
    });

    // ۶. رفرش کردن مسیرها
    revalidatePath(`/dashboard/tickets/${ticketId}`);
    revalidatePath(`/dashboard?view=support-tickets`);

    return { success: true, message: "پاسخ شما با موفقیت ارسال شد." };
  } catch (error) {
    console.error("POST_USER_REPLY_ERROR", error);
    return { success: false, message: "خطا در ارسال پاسخ." };
  }
}
