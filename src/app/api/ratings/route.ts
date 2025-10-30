import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  // ۱. بررسی اینکه کاربر لاگین کرده است
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const { orderId, score, comment } = body;

    // ۲. اعتبارسنجی ورودی‌ها
    if (!orderId || !score) {
      return new NextResponse(
        "اطلاعات ارسالی ناقص است (شناسه سفارش و امتیاز اجباری است)",
        { status: 400 }
      );
    }
    if (typeof score !== "number" || score < 1 || score > 5) {
      return new NextResponse("امتیاز باید یک عدد بین ۱ تا ۵ باشد", {
        status: 400,
      });
    }

    // ۳. پیدا کردن سفارش و بررسی‌های امنیتی و منطقی
    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        surpriseBag: {
          select: { storeId: true },
        },
      },
    });

    if (!order) {
      return new NextResponse("سفارش مورد نظر یافت نشد", { status: 404 });
    }

    if (order.userId !== session.user.id) {
      return new NextResponse(
        "Forbidden: شما اجازه امتیازدهی به این سفارش را ندارید",
        { status: 403 }
      );
    }

    if (order.status !== "COLLECTED") {
      return new NextResponse(
        "شما فقط می‌توانید به سفارش‌های تحویل گرفته شده امتیاز دهید",
        { status: 400 }
      );
    }

    // ۴. بررسی اینکه آیا این سفارش قبلاً امتیازدهی شده است یا نه
    const existingRating = await prisma.rating.findUnique({
      where: {
        orderId: orderId,
      },
    });

    if (existingRating) {
      return new NextResponse("شما قبلاً به این سفارش امتیاز داده‌اید", {
        status: 409,
      });
    }

    // ۵. اگر همه چیز درست بود، امتیاز جدید را در دیتابیس ذخیره کن
    const newRating = await prisma.rating.create({
      data: {
        score: score,
        comment: comment,
        userId: session.user.id,
        orderId: orderId,
        storeId: order.surpriseBag.storeId,
      },
    });

    return NextResponse.json(newRating);
  } catch (error) {
    console.error("CREATE_RATING_ERROR", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
