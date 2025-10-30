// مسیر: src/app/api/finance/pending-payouts/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Decimal } from "@prisma/client/runtime/library";

export async function GET() {
  const session = await getServerSession(authOptions);

  const allowedRoles = ["ADMIN", "FINANCE_ADMIN"];
  if (!session?.user?.role || !allowedRoles.includes(session.user.role)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const ordersToSettle = await prisma.order.findMany({
      where: {
        paymentStatus: "PAID",
        isSettled: { not: true },
      },
      include: {
        surpriseBag: {
          include: {
            store: true, // همه اطلاعات استور را می‌خوانیم
          },
        },
      },
    });

    const payoutsByStore: Record<
      string,
      {
        storeName: string;
        bankIban: string | null;
        pendingAmount: Decimal;
      }
    > = {};

    for (const order of ordersToSettle) {
      if (!order.surpriseBag || !order.surpriseBag.store) {
        continue;
      }
      const store = order.surpriseBag.store;
      
      // ===== شروع تغییر: استفاده از کارمزد ذخیره شده در سفارش =====
      const feePercentage = order.platformFeePercentage ?? new Decimal(0);
      // ===== پایان تغییر =====
      
      const basePrice = order.basePrice ?? new Decimal(0);
      const commission = basePrice.mul(feePercentage).div(100);
      const vendorShare = basePrice.sub(commission);

      if (!payoutsByStore[store.id]) {
        payoutsByStore[store.id] = {
          storeName: store.name,
          bankIban: store.bankIban,
          pendingAmount: new Decimal(0),
        };
      }
      payoutsByStore[store.id].pendingAmount =
        payoutsByStore[store.id].pendingAmount.add(vendorShare);
    }

    const result = Object.entries(payoutsByStore).map(([storeId, data]) => ({
      storeId,
      ...data,
      pendingAmount: data.pendingAmount.toNumber(),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("PENDING_PAYOUTS_ERROR", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}