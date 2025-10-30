// مسیر: src/app/api/finance/settle-payout/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Decimal } from "@prisma/client/runtime/library";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  // ۱. بررسی دسترسی (بدون تغییر)
  const allowedRoles = ["ADMIN", "FINANCE_ADMIN"];
  if (!session?.user?.role || !allowedRoles.includes(session.user.role)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();

    // ۲. لاگ گرفتن از اطلاعات دریافتی (طبق پیشنهاد شما)
    console.log("Received data for settlement:", body);

    const { storeId, amount, referenceNumber, payoutDate } = body;

    // ۳. اعتبارسنجی ورودی‌ها
    if (!storeId || !amount || !payoutDate) {
      return new NextResponse(
        "Missing required fields: storeId, amount, or payoutDate",
        { status: 400 }
      );
    }

    const ordersToSettle = await prisma.order.findMany({
      where: {
        surpriseBag: { storeId },
        paymentStatus: "PAID",
        isSettled: false,
      },
      select: { id: true }, // فقط شناسه‌ها را برای آپدیت نیاز داریم
    });

    if (ordersToSettle.length === 0) {
      return new NextResponse("No unsettled orders found for this store.", {
        status: 404,
      });
    }

    // ۴. استفاده از تراکنش برای تضمین یکپارچگی داده‌ها
    const newPayout = await prisma.$transaction(async (tx) => {
      // الف) ایجاد رکورد تسویه حساب جدید
      const payout = await tx.payout.create({
        data: {
          storeId: storeId,
          amount: new Decimal(amount),
          referenceNumber: referenceNumber,
          payoutDate: new Date(payoutDate), // تاریخ را به فرمت Date تبدیل می‌کنیم
        },
      });

      // ب) آپدیت کردن تمام سفارش‌های تسویه شده و اتصال آن‌ها به رکورد تسویه جدید
      await tx.order.updateMany({
        where: {
          id: { in: ordersToSettle.map((o) => o.id) },
        },
        data: {
          isSettled: true,
          payoutId: payout.id,
        },
      });

      return payout;
    });

    // ۵. ارسال یک پاسخ موفقیت‌آمیز و کامل
    return NextResponse.json({
      message: `Payout successful for store ${storeId}.`,
      payoutId: newPayout.id,
    });
  } catch (error) {
    console.error("SETTLE_PAYOUT_ERROR", error);
    // ارسال پیام خطای دقیق‌تر در حالت توسعه
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return new NextResponse(
      JSON.stringify({ error: "Internal Server Error", details: errorMessage }),
      { status: 500 }
    );
  }
}
