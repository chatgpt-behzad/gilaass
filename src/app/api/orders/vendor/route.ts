// مسیر: src/app/api/orders/vendor/route.ts

import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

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
            return NextResponse.json({ data: [], total: 0 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const skip = (page - 1) * limit;

        const [orders, totalOrders] = await prisma.$transaction([
            prisma.order.findMany({
                where: {
                    surpriseBag: {
                        storeId: store.id,
                    },
                },
                select: {
                    id: true,
                    status: true,
                    paymentStatus: true,
                    quantityOrdered: true,
                    totalAmountPaid: true,
                    createdAt: true,
                    updatedAt: true,
                    transactionId: true,
                    // ===== شروع تغییرات =====
                    // اضافه کردن فیلدهای ارسال به select
                    shippingMethod: true,
                    province: true,
                    city: true,
                    address: true,
                    postalCode: true,
                    recipientMobile: true,
                    // ===== پایان تغییرات =====
                    surpriseBag: {
                        select: {
                            id: true,
                            name: true,
                            unitType: true,
                            store: {
                                select: { id: true, name: true },
                            },
                        },
                    },
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
                take: limit,
                skip: skip,
            }),
            prisma.order.count({
                where: {
                    surpriseBag: {
                        storeId: store.id,
                    },
                },
            }),
        ]);

        // سریالایز کردن داده‌ها برای ارسال به کلاینت
        const serializableOrders = orders.map((order) => ({
            ...order,
            quantityOrdered: Number(order.quantityOrdered),
            totalAmountPaid: order.totalAmountPaid
                ? Number(order.totalAmountPaid)
                : null,
        }));

        return NextResponse.json({
            data: serializableOrders,
            total: totalOrders,
        });
    } catch (error) {
        console.error("GET_VENDOR_ORDERS_ERROR", error);
        return new NextResponse("خطای داخلی سرور", { status: 500 });
    }
}