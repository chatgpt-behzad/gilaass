// مسیر: src/lib/actions/order.actions.ts

"use server";

import { prisma } from "@/lib/prisma";
import { OrderStatus, PaymentStatus } from "@prisma/client";

const EXPIRATION_MINUTES = 10;

/**
 * سفارش‌های منقضی شده برای یک فروشگاه خاص را پاک‌سازی کرده و موجودی را برمی‌گرداند
 * @param storeId - شناسه‌ی فروشگاهی که باید پاک‌سازی شود
 */
export async function cleanupExpiredOrdersForStore(storeId: string) {
  const expirationTime = new Date(Date.now() - EXPIRATION_MINUTES * 60 * 1000);

  // واکشی سفارش‌های منقضی شده مربوط به این فروشگاه
  const expiredOrders = await prisma.order.findMany({
    where: {
      surpriseBag: {
        storeId: storeId,
      },
      paymentStatus: "PENDING",
      expiresAt: { lt: expirationTime },
      stockHasBeenRestored: false,
    },
    // فیلد quantityOrdered را برای بازگرداندن موجودی صحیح، select می‌کنیم
    select: {
      id: true,
      surpriseBagId: true,
      quantityOrdered: true,
    },
  });

  if (expiredOrders.length === 0) {
    return;
  }

  console.log(
    `Found ${expiredOrders.length} expired orders for store ${storeId}. Cleaning up...`
  );

  // استفاده از تراکنش برای تضمین یکپارچگی
  await prisma.$transaction(async (tx) => {
    // بازگرداندن موجودی‌ها
    for (const order of expiredOrders) {
      await tx.surpriseBag.update({
        where: { id: order.surpriseBagId },
        // موجودی را به اندازه مقدار سفارش داده شده (quantityOrdered) افزایش می‌دهیم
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
        stockHasBeenRestored: true,
      },
    });
  });

  console.log(`Cleanup complete for store ${storeId}.`);
}
