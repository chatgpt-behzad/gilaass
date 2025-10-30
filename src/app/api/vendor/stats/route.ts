// مسیر: src/app/api/vendor/stats/route.ts

import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";
import moment from "jalali-moment";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      return new NextResponse("Store not found", { status: 404 });
    }

    const range = request.nextUrl.searchParams.get("range") || "7d";
    const fromDate = new Date();
    if (range === "30d") {
      fromDate.setDate(fromDate.getDate() - 30);
    } else if (range === "this_month") {
      fromDate.setDate(1);
      fromDate.setHours(0, 0, 0, 0);
    } else {
      fromDate.setDate(fromDate.getDate() - 7);
    }

    // ===== شروع تغییر ۱: کوئری‌ها را برای خواندن کارمزد سفارش اصلاح می‌کنیم =====
    const paidOrdersInDateRange = await prisma.order.findMany({
      where: {
        surpriseBag: { storeId: store.id },
        paymentStatus: "PAID",
        createdAt: { gte: fromDate },
      },
      select: {
        basePrice: true,
        isSettled: true,
        createdAt: true,
        platformFeePercentage: true, // <-- فیلد کارمزد اضافه شد
        surpriseBag: { select: { id: true, name: true } },
      },
    });

    const allSettledOrders = await prisma.order.findMany({
      where: {
        surpriseBag: { storeId: store.id },
        paymentStatus: "PAID",
        isSettled: true,
      },
      select: { 
        basePrice: true,
        platformFeePercentage: true, // <-- فیلد کارمزد اضافه شد
      },
    });
    // ===== پایان تغییر ۱ =====

    let totalSales = new Decimal(0);
    let pendingPayout = new Decimal(0);
    let totalCommissionPaid = new Decimal(0);

    for (const order of paidOrdersInDateRange) {
      const basePrice = order.basePrice ?? new Decimal(0);
      
      // ===== شروع تغییر ۲: استفاده از کارمزد ذخیره شده در سفارش =====
      const feePercentage = order.platformFeePercentage ?? new Decimal(0);
      // ===== پایان تغییر ۲ =====
      
      const commission = basePrice.mul(feePercentage).div(100);

      totalSales = totalSales.add(basePrice);
      totalCommissionPaid = totalCommissionPaid.add(commission);

      if (order.isSettled === false) {
        const vendorShare = basePrice.sub(commission);
        pendingPayout = pendingPayout.add(vendorShare);
      }
    }

    let totalSettledAmount = new Decimal(0);
    for (const order of allSettledOrders) {
      const basePrice = order.basePrice ?? new Decimal(0);
      
      // ===== شروع تغییر ۳: استفاده از کارمزد ذخیره شده در سفارش =====
      const feePercentage = order.platformFeePercentage ?? new Decimal(0);
      // ===== پایان تغییر ۳ =====
      
      const commission = basePrice.mul(feePercentage).div(100);
      const vendorShare = basePrice.sub(commission);
      totalSettledAmount = totalSettledAmount.add(vendorShare);
    }

    const totalProductsSold = paidOrdersInDateRange.length;
    const allOrdersCount = await prisma.order.count({
      where: {
        surpriseBag: { storeId: store.id },
        createdAt: { gte: fromDate },
      },
    });
    const conversionRate =
      allOrdersCount > 0 ? (totalProductsSold / allOrdersCount) * 100 : 0;
    const productSalesCount = paidOrdersInDateRange.reduce((acc, order) => {
      const bagId = order.surpriseBag.id;
      acc[bagId] = acc[bagId] || { name: order.surpriseBag.name, count: 0 };
      acc[bagId].count++;
      return acc;
    }, {} as Record<string, { name: string; count: number }>);
    const popularProducts = Object.values(productSalesCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const salesByJalaliDate = paidOrdersInDateRange.reduce((acc, order) => {
      const jalaliDate = moment(order.createdAt).format("jYYYY-jMM-jDD");
      const orderBasePrice = Number(order.basePrice || 0);
      acc[jalaliDate] = (acc[jalaliDate] || 0) + orderBasePrice;
      return acc;
    }, {} as Record<string, number>);

    const chartData = Object.entries(salesByJalaliDate)
      .map(([date, total]) => ({
        date: moment(date, "jYYYY-jMM-jDD").format("jMM/jDD"),
        total,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      totalSales: totalSales.toNumber(),
      totalProductsSold,
      pendingPayout: pendingPayout.toNumber(),
      totalCommissionPaid: totalCommissionPaid.toNumber(),
      totalSettledAmount: totalSettledAmount.toNumber(),
      conversionRate: conversionRate.toFixed(1),
      popularProducts,
      salesChartData: chartData,
    });
  } catch (error) {
    console.error("VENDOR_STATS_GET_ERROR", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}