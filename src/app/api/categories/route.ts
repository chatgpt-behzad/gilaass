// مسیر: src/app/api/categories/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // تمام دسته‌بندی‌ها را از دیتابیس می‌خوانیم
    const categories = await prisma.category.findMany({
      orderBy: {
        name: "asc", // مرتب‌سازی بر اساس نام برای نمایش بهتر در لیست
      },
    });

    // لیست دسته‌بندی‌ها را به صورت JSON برمی‌گردانیم
    return NextResponse.json(categories);
  } catch (error) {
    console.error("[CATEGORIES_GET_ERROR]", error);
    // در صورت بروز خطا، یک پیام خطای سرور برمی‌گردانیم
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
