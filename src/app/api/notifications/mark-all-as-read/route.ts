// مسیر: src/app/api/notifications/mark-all-as-read/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ما از متد POST استفاده می‌کنیم چون این عملیات وضعیت دیتابیس را تغییر می‌دهد
export async function POST() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    // با استفاده از updateMany، تمام نوتیفیکیشن‌های خوانده نشده این کاربر را آپدیت می‌کنیم
    const updatedNotifications = await prisma.notification.updateMany({
      where: {
        userId: session.user.id,
        read: false, // فقط آنهایی که خوانده نشده‌اند
      },
      data: {
        read: true, // وضعیت آنها را به "خوانده شده" تغییر می‌دهیم
      },
    });

    // تعداد نوتیفیکیشن‌هایی که آپدیت شدند را برمی‌گردانیم
    return NextResponse.json({ count: updatedNotifications.count });
  } catch (error) {
    console.error("[NOTIFICATIONS_MARK_AS_READ_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
