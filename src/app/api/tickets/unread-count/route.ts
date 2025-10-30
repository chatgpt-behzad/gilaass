// مسیر: src/app/api/tickets/unread-count/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  // اگر کاربر لاگین نکرده باشد، تعداد را صفر برمی‌گردانیم
  if (!session?.user?.id) {
    return NextResponse.json({ count: 0 });
  }

  try {
    // فقط تیکت‌های متعلق به این کاربر که وضعیتشان "ANSWERED" است را می‌شماریم
    const count = await prisma.ticket.count({
      where: {
        userId: session.user.id,
        status: "ANSWERED",
      },
    });

    return NextResponse.json({ count });
  } catch (error) {
    console.error("UNREAD_TICKETS_COUNT_ERROR", error);
    // در صورت بروز هرگونه خطا، صفر برمی‌گردانیم تا UI دچار مشکل نشود
    return NextResponse.json({ count: 0 });
  }
}
