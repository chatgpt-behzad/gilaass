// src/app/api/stores/my-store/route.ts

import { authOptions } from "@/lib/auth";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

// این تابع GET از قبل وجود داشت
export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = await prisma.store.findUnique({
    where: { ownerId: session.user.id },
    include: { ratings: true },
  });

  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  const avgRating =
    store.ratings.length > 0
      ? store.ratings.reduce((acc, rating) => acc + rating.score, 0) /
        store.ratings.length
      : 0;

  return NextResponse.json({
    ...store,
    avgRating,
    ratingCount: store.ratings.length,
  });
}

// --- تابع جدید PUT را اینجا اضافه کنید ---
export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, address, imageUrl } = body;

    // اعتبارسنجی ورودی‌ها
    if (!name || !address) {
      return NextResponse.json(
        { error: "Name and address are required" },
        { status: 400 }
      );
    }

    // پیدا کردن فروشگاه کاربر برای به‌روزرسانی
    const updatedStore = await prisma.store.update({
      where: { ownerId: session.user.id },
      data: {
        name,
        address,
        imageUrl,
      },
    });

    return NextResponse.json(updatedStore);
  } catch (error) {
    console.error("STORE_UPDATE_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
