// مسیر: src/app/api/orders/[orderId]/collect/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Role, OrderStatus, PaymentStatus } from "@prisma/client";

// این API فقط متد PATCH را برای تغییر وضعیت به "تحویل شده" مدیریت می‌کند
export async function PATCH(
  // ۱. تایپ ورودی دوم تابع را اصلاح می‌کنیم. حالا params یک Promise است.
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== Role.VENDOR) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ۲. قبل از استفاده، Promise را await می‌کنیم تا به مقدار آن دسترسی پیدا کنیم.
  const { orderId } = await params;
  if (!orderId) {
    return NextResponse.json(
      { error: "Order ID is required" },
      { status: 400 }
    );
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      return NextResponse.json(
        { error: "Vendor store not found." },
        { status: 404 }
      );
    }

    const orderToUpdate = await prisma.order.findFirst({
      where: {
        id: orderId,
        surpriseBag: {
          storeId: store.id,
        },
      },
    });

    if (!orderToUpdate) {
      return NextResponse.json(
        { error: "Order not found or does not belong to this vendor." },
        { status: 404 }
      );
    }

    if (
      orderToUpdate.status !== OrderStatus.RESERVED ||
      orderToUpdate.paymentStatus !== PaymentStatus.PAID
    ) {
      return NextResponse.json(
        { error: "Only reserved and paid orders can be marked as collected." },
        { status: 409 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: {
        id: orderId,
      },
      data: {
        status: OrderStatus.COLLECTED,
      },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Error updating order to collected:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
