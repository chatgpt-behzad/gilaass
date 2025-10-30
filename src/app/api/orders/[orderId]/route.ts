// src/app/api/orders/[orderId]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

import type { OrderStatus } from "@prisma/client";

// ۱. تایپ ورودی را اصلاح می‌کنیم
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  // ۲. پراپ‌ها را await می‌کنیم
  const { orderId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!orderId) {
    return NextResponse.json(
      { error: "آی‌دی سفارش مشخص نشده است" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const { status } = body as { status: OrderStatus };

    if (!status || status !== "CANCELLED") {
      return NextResponse.json(
        { error: "این عملیات فقط برای لغو سفارش مجاز است." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        surpriseBag: {
          include: {
            store: true,
          },
        },
      },
    });

    if (!order || order.surpriseBag.store.ownerId !== session.user.id) {
      return NextResponse.json(
        { error: "Forbidden: You do not own this order" },
        { status: 403 }
      );
    }

    if (order.status !== "RESERVED") {
      return NextResponse.json(
        {
          error: `این سفارش قبلاً ${
            order.status === "COLLECTED" ? "تحویل" : "لغو"
          } شده است و قابل تغییر نیست.`,
        },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json(
        {
          error:
            "امکان لغو یک سفارش پرداخت شده وجود ندارد. لطفاً با پشتیبانی تماس بگیرید.",
        },
        { status: 403 }
      );
    }

    // ===== شروع تغییر اصلی =====
    // استفاده از تراکنش برای تضمین انجام هر دو عملیات با هم
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" },
      });

      // موجودی کالا را به انبار برمی‌گردانیم
      await tx.surpriseBag.update({
        where: { id: order.surpriseBagId },
        data: {
          // از نام فیلد صحیح `availableUnits` استفاده می‌کنیم
          availableUnits: {
            increment: 1, // یا order.quantityOrdered اگر مقدار سفارش متفاوت است
          },
        },
      });

      return updated;
    });
    // ===== پایان تغییر اصلی =====

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("UPDATE_ORDER_STATUS_ERROR", error);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}

// تابع GET بدون تغییر باقی می‌ماند
export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!orderId) {
    return NextResponse.json(
      { error: "Order ID is required" },
      { status: 400 }
    );
  }

  try {
    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        surpriseBag: {
          include: {
            store: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (
      order.userId !== session.user.id &&
      order.surpriseBag.store.ownerId !== session.user.id
    ) {
      return NextResponse.json({ error: "Access Denied" }, { status: 403 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("GET_ORDER_BY_ID_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
