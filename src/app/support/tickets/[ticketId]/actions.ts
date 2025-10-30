// مسیر: src/app/support/tickets/[ticketId]/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TicketStatus, Role } from "@prisma/client";
import { z } from "zod";

// Schema اعتبارسنجی برای پاسخ کاربر
const replySchema = z.object({
  content: z.string().min(1, "پاسخ نمی‌تواند خالی باشد."),
  ticketId: z.string(),
});

// نوع خروجی استاندارد برای تمام اکشن‌ها
type ActionResult = {
  success: boolean;
  message: string;
};

/**
 * اکشن برای ثبت پاسخ توسط کاربر یا پشتیبان
 * این تابع وضعیت تیکت را بر اساس نقش فرستنده تغییر می‌دهد
 */
export async function postReply(
  prevState: unknown,
  formData: FormData
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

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
    const ticketToUpdate = await prisma.ticket.findUnique({
      where: { id: ticketId },
      select: { userId: true, title: true, status: true },
    });

    if (!ticketToUpdate) {
      return { success: false, message: "تیکت مورد نظر یافت نشد." };
    }

    // بررسی دسترسی: یا باید صاحب تیکت باشد یا پشتیبان/ادمین
    const isOwner = ticketToUpdate.userId === session.user.id;
    const isSupportStaff = ["ADMIN", "SUPPORT"].includes(session.user.role);

    if (!isOwner && !isSupportStaff) {
      return {
        success: false,
        message: "شما اجازه ارسال پاسخ به این تیکت را ندارید.",
      };
    }

    // جلوگیری از پاسخ به تیکت بسته شده
    if (ticketToUpdate.status === "CLOSED") {
      return {
        success: false,
        message: "این تیکت بسته شده است و امکان ارسال پیام وجود ندارد.",
      };
    }

    // تعیین وضعیت جدید تیکت بر اساس نقش فرستنده
    const newStatus: TicketStatus = isSupportStaff ? "ANSWERED" : "OPEN";

    await prisma.$transaction([
      prisma.ticketMessage.create({
        data: {
          content,
          ticketId,
          senderId: session.user.id,
        },
      }),
      prisma.ticket.update({
        where: { id: ticketId },
        data: {
          status: newStatus,
          updatedAt: new Date(),
        },
      }),
      // فقط در صورتی نوتیفیکیشن ارسال کن که پشتیبان پاسخ داده باشد
      ...(isSupportStaff
        ? [
            prisma.notification.create({
              data: {
                userId: ticketToUpdate.userId,
                message: `پاسخ جدیدی برای تیکت شما با عنوان «${ticketToUpdate.title}» ثبت شد.`,
                link: `/dashboard?view=support-tickets&ticketId=${ticketId}`,
              },
            }),
          ]
        : []),
    ]);

    // رفرش کردن مسیرهای مربوطه
    revalidatePath(`/support/tickets/${ticketId}`);
    revalidatePath(`/dashboard?view=support-tickets`);

    return { success: true, message: "پاسخ شما با موفقیت ثبت شد." };
  } catch (error) {
    console.error("POST_REPLY_ERROR", error);
    return { success: false, message: "خطا در ارسال پاسخ." };
  }
}

/**
 * اکشن برای تغییر وضعیت تیکت (بستن یا باز کردن مجدد) توسط پشتیبان
 */
export async function changeTicketStatus(
  ticketId: string,
  newStatus: TicketStatus
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);

  // شرط بررسی دسترسی اصلاح شده
  if (
    !session?.user?.id ||
    (session.user.role !== Role.ADMIN && session.user.role !== Role.SUPPORT)
  ) {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  try {
    await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        status: newStatus,
        updatedAt: new Date(),
      },
    });

    revalidatePath(`/support/tickets/${ticketId}`);
    revalidatePath(`/support/tickets`);

    const statusText =
      newStatus === "CLOSED"
        ? "بسته شده"
        : newStatus === "ANSWERED"
        ? "پاسخ داده شده"
        : "باز";

    return {
      success: true,
      message: `وضعیت تیکت با موفقیت به "${statusText}" تغییر کرد.`,
    };
  } catch (error) {
    console.error("CHANGE_TICKET_STATUS_ERROR", error);
    return { success: false, message: "خطا در تغییر وضعیت تیکت." };
  }
}
