// مسیر: src/app/api/stores/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  // فقط چک می‌کنیم کاربر لاگین کرده باشد
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      name,
      address,
      latitude,
      longitude,
      province,
      city,
      categoryId,
      imageUrl, // این فیلد هم از فرم شما می‌آید
    } = body;

    // اعتبارسنجی تمام فیلدهای مورد نیاز
    if (
      !name ||
      !address ||
      latitude == null ||
      longitude == null ||
      !province ||
      !city ||
      !categoryId
    ) {
      return new NextResponse("اطلاعات ناقص است", { status: 400 });
    }

    const userId = session.user.id;

    // چک کردن اینکه آیا کاربر از قبل فروشگاهی دارد یا نه
    const existingStore = await prisma.store.findUnique({
      where: {
        ownerId: userId,
      },
    });

    if (existingStore) {
      return new NextResponse("شما قبلاً یک فروشگاه ثبت کرده‌اید", {
        status: 409, // 409 Conflict
      });
    }

    // استفاده از تراکنش برای تضمین انجام هر دو عملیات با هم
    const newStore = await prisma.$transaction(async (tx) => {
      // ۱. ساخت فروشگاه جدید با تمام اطلاعات
      const store = await tx.store.create({
        data: {
          name,
          address,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          province,
          city,
          imageUrl: imageUrl || null,
          owner: {
            connect: { id: userId },
          },
          category: categoryId
            ? {
                connect: { id: categoryId },
              }
            : undefined,
        },
      });

      // ۲. ارتقای نقش کاربر به VENDOR
      await tx.user.update({
        where: { id: userId },
        data: { role: "VENDOR" },
      });

      return store;
    });

    return NextResponse.json(newStore, { status: 201 }); // 201 Created
  } catch (error) {
    console.error("CREATE_STORE_ERROR", error);
    return new NextResponse("خطای داخلی سرور", { status: 500 });
  }
}
