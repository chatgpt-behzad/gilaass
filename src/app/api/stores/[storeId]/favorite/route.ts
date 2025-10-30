// مسیر: src/app/api/stores/[storeId]/favorite/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { RouteContext } from "@/types/route-handler"; // ۱. ایمپورت تایپ جدید

type FavoriteRouteParams = {
  storeId: string;
};

// ۲. استفاده از تایپ مشترک
export async function POST(
  request: Request,
  context: RouteContext<FavoriteRouteParams>
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const userId = session.user.id;
  // ۳. await کردن context.params
  const { storeId } = await context.params;

  if (!storeId) {
    return new NextResponse("Store ID is required", { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        favoriteStores: {
          where: { id: storeId },
          select: { id: true },
        },
      },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    const isAlreadyFavorited = user.favoriteStores.length > 0;
    let message: string;

    if (isAlreadyFavorited) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          favoriteStores: {
            disconnect: { id: storeId },
          },
        },
      });
      message = "فروشگاه از علاقه‌مندی‌ها حذف شد";
    } else {
      await prisma.user.update({
        where: { id: userId },
        data: {
          favoriteStores: {
            connect: { id: storeId },
          },
        },
      });
      message = "فروشگاه به علاقه‌مندی‌ها اضافه شد";
    }

    return NextResponse.json({ message });
  } catch (error) {
    console.error("[FAVORITE_TOGGLE_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
