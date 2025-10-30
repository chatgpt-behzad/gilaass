// مسیر: src/app/api/notifications/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_request: Request) {
  const session = await getServerSession(authOptions);

  // ۱. اول مطمئن میشیم که کاربر لاگین کرده
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    // ۲. تمام نوتیفیکیشن‌های این کاربر را از دیتابیس می‌خوانیم
    const notifications = await prisma.notification.findMany({
      where: {
        userId: session.user.id,
      },
      // ۳. نتایج را بر اساس تاریخ ساخت (جدیدترین‌ها اول) مرتب می‌کنیم
      orderBy: {
        createdAt: "desc",
      },
      // ۴. برای بهینه‌سازی، فقط ۲۰ نوتیفیکیشن آخر را برمی‌گردانیم
      take: 20,
    });

    return NextResponse.json(notifications);
  } catch (error) {
    console.error("[NOTIFICATIONS_GET_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
