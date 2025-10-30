// مسیر: src/app/api/orders/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { Decimal } from "@prisma/client/runtime/library";
import { OrderStatus, PaymentStatus } from "@prisma/client";

// Schema برای اعتبارسنجی داده‌های ورودی
const orderSchema = z.object({
  surpriseBagId: z.string(),
  quantityOrdered: z.number().min(0.01, "مقدار سفارش باید مثبت باشد."),
});

// ثابت‌ها
const VAT_RATE = new Decimal(0.05); // 5% مالیات بر ارزش افزوده
const EXPIRATION_MINUTES = 10; // زمان انقضای سفارش در انتظار پرداخت

/**
 * این تابع سفارش‌های پرداخت نشده و منقضی شده را در کل سیستم پاکسازی می‌کند
 * و موجودی کالا را به انبار برمی‌گرداند.
 */
async function cleanupAnyExpiredOrders() {
  const expirationTime = new Date(Date.now() - EXPIRATION_MINUTES * 60 * 1000);

  const expiredOrders = await prisma.order.findMany({
    where: {
      paymentStatus: "PENDING",
      expiresAt: { lt: expirationTime },
      stockHasBeenRestored: false, // فقط سفارش‌هایی که هنوز موجودی‌شان برنگشته
    },
    select: {
      id: true,
      surpriseBagId: true,
      quantityOrdered: true, // این فیلد برای بازگرداندن موجودی صحیح، ضروری است
    },
  });

  if (expiredOrders.length === 0) {
    return; // اگر سفارش منقضی شده‌ای نبود، از تابع خارج شو
  }

  // استفاده از تراکنش برای تضمین یکپارچگی داده‌ها
  await prisma.$transaction(async (tx) => {
    // بازگرداندن موجودی‌ها
    for (const order of expiredOrders) {
      await tx.surpriseBag.update({
        where: { id: order.surpriseBagId },
        data: { availableUnits: { increment: order.quantityOrdered } },
      });
    }

    // آپدیت کردن وضعیت سفارش‌های منقضی شده
    await tx.order.updateMany({
      where: {
        id: { in: expiredOrders.map((o) => o.id) },
      },
      data: {
        status: OrderStatus.CANCELLED,
        paymentStatus: PaymentStatus.FAILED,
        stockHasBeenRestored: true, // علامت‌گذاری به عنوان بازگردانده شده
      },
    });
  });

  console.log(`Restored stock for ${expiredOrders.length} expired orders.`);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    // 1. قبل از هر کاری، سفارش‌های منقضی شده را پاکسازی کن
    await cleanupAnyExpiredOrders();

    const body = await request.json();
    const validation = orderSchema.safeParse(body);

    if (!validation.success) {
      return new NextResponse(validation.error.errors[0].message, {
        status: 400,
      });
    }

    const { surpriseBagId, quantityOrdered } = validation.data;

    // ===== شروع تغییر ۱: خواندن اطلاعات دسته‌بندی برای گرفتن درصد کارمزد =====
    const surpriseBag = await prisma.surpriseBag.findUnique({
      where: { id: surpriseBagId },
      include: {
        store: {
          include: {
            category: {
              select: { platformFeePercentage: true },
            },
          },
        },
      },
    });
    // ===== پایان تغییر ۱ =====

    if (!surpriseBag) {
      return new NextResponse("پیشنهاد ویژه یافت نشد", { status: 404 });
    }

    if (new Decimal(surpriseBag.availableUnits).lt(quantityOrdered)) {
      return new NextResponse("موجودی این بسته کافی نیست.", { status: 400 });
    }

    // 3. ایجاد سفارش جدید
    const expiresAt = new Date(Date.now() + EXPIRATION_MINUTES * 60 * 1000);

    const basePricePerUnit = new Decimal(surpriseBag.price);
    const totalBasePrice = basePricePerUnit.mul(quantityOrdered);
    const vatAmount = totalBasePrice.mul(VAT_RATE);
    const totalAmountPaid = totalBasePrice.add(vatAmount);

    const newOrder = await prisma.$transaction(async (tx) => {
      // کاهش موجودی انبار
      await tx.surpriseBag.update({
        where: { id: surpriseBagId },
        data: { availableUnits: { decrement: new Decimal(quantityOrdered) } },
      });

      // ایجاد رکورد سفارش جدید
      const createdOrder = await tx.order.create({
        // ===== شروع تغییر ۲: اضافه کردن کارمزد به رکورد سفارش =====
        data: {
          userId: session.user.id,
          surpriseBagId: surpriseBagId,
          quantityOrdered: new Decimal(quantityOrdered),
          basePrice: totalBasePrice,
          vatAmount: vatAmount,
          totalAmountPaid: totalAmountPaid,
          platformFeePercentage:
            surpriseBag?.store?.category?.platformFeePercentage ??
            new Decimal(0),
          status: OrderStatus.RESERVED,
          paymentStatus: PaymentStatus.PENDING,
          expiresAt: expiresAt,
        },
        // ===== پایان تغییر ۲ =====
      });

      return createdOrder;
    });

    return NextResponse.json(newOrder);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new NextResponse(JSON.stringify(error.issues), { status: 400 });
    }
    console.error("CREATE_ORDER_ERROR", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}