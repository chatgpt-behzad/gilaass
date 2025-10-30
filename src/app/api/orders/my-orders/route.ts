// مسیر: src/app/api/orders/my-orders/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

// تابع کمکی omit بدون تغییر
function omit<T, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
  const newObj = { ...obj };
  for (const key of keys) {
    delete newObj[key];
  }
  return newObj;
}

export async function GET() {
  console.log("[API START] /api/orders/my-orders called.");
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    console.error("[API ERROR] Unauthorized access attempt.");
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    console.log(`[API INFO] Fetching orders for userId: ${session.user.id}`);
    const ordersFromDb = await prisma.order.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        surpriseBag: {
          include: {
            store: true,
          },
        },
        rating: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    console.log(`[API INFO] Found ${ordersFromDb.length} orders from DB.`);

    console.log("[API INFO] Starting serialization...");
    const serializableOrders = ordersFromDb
      .filter((order) => {
        if (!order.surpriseBag || !order.surpriseBag.store) {
          console.warn(
            `[API WARN] Filtering out order with incomplete data: ${order.id}`
          );
          return false;
        }
        return true;
      })
      .map((order) => {
        // ... (کد map و omit بدون تغییر)
        const sensitiveStoreKeys = [
          "ownerId",
          "bankIban",
          "bankCardNumber",
          "bankInfoVerified",
          "nationalId",
        ] as const;
        const safeStoreData = omit(order.surpriseBag.store, sensitiveStoreKeys);
        return {
          ...order,
          quantityOrdered: Number(order.quantityOrdered),
          basePrice: order.basePrice ? Number(order.basePrice) : null,
          vatAmount: order.vatAmount ? Number(order.vatAmount) : null,
          totalAmountPaid: order.totalAmountPaid
            ? Number(order.totalAmountPaid)
            : null,
          platformFeePercentage: order.platformFeePercentage
            ? Number(order.platformFeePercentage)
            : null,
          createdAt: order.createdAt.toISOString(),
          updatedAt: order.updatedAt.toISOString(),
          expiresAt: order.expiresAt ? order.expiresAt.toISOString() : null,
          surpriseBag: {
            ...order.surpriseBag,
            price: Number(order.surpriseBag.price),
            originalPrice: Number(order.surpriseBag.originalPrice),
            availableUnits: Number(order.surpriseBag.availableUnits),
            createdAt: order.surpriseBag.createdAt.toISOString(),
            updatedAt: order.surpriseBag.updatedAt.toISOString(),
            pickupStartTime: order.surpriseBag.pickupStartTime
              ? order.surpriseBag.pickupStartTime.toISOString()
              : null,
            pickupEndTime: order.surpriseBag.pickupEndTime
              ? order.surpriseBag.pickupEndTime.toISOString()
              : null,
            store: safeStoreData,
          },
          rating: order.rating
            ? {
                ...order.rating,
                createdAt: order.rating.createdAt.toISOString(),
              }
            : null,
        };
      });
    console.log("[API INFO] Serialization complete. Sending response.");

    return NextResponse.json(serializableOrders);
  } catch (error) {
    console.error("GET_MY_ORDERS_ERROR", error);
    const errorMessage =
      error instanceof Error ? error.message : "Internal Server Error";
    return new NextResponse(
      JSON.stringify({ error: "خطای داخلی سرور", details: errorMessage }),
      { status: 500 }
    );
  }
}
