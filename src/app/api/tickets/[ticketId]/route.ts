// مسیر: src/app/api/tickets/[ticketId]/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ۱. تایپ ورودی دوم تابع GET را اصلاح می‌کنیم
export async function GET(
  request: Request,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // ۲. قبل از استفاده، Promise را await می‌کنیم
  const { ticketId } = await params;
  if (!ticketId) {
    return new NextResponse("Ticket ID is required", { status: 400 });
  }

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        messages: {
          include: {
            sender: {
              select: { name: true, role: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!ticket) {
      return new NextResponse("Ticket not found", { status: 404 });
    }

    // بررسی امنیتی: اطمینان از اینکه تیکت متعلق به کاربر فعلی است یا کاربر ادمین/پشتیبان است
    const isOwner = ticket.userId === session.user.id;
    const isSupportStaff = ["ADMIN", "SUPPORT"].includes(session.user.role);

    if (!isOwner && !isSupportStaff) {
      return new NextResponse("Forbidden: Access denied", { status: 403 });
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error("[TICKET_GET_BY_ID_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
