// مسیر: src/app/api/users/me/favorites/route.ts

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const userWithFavorites = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        favoriteStores: {
          select: {
            id: true,
            name: true,
            address: true,
            imageUrl: true,
            ratings: {
              select: {
                score: true,
              },
            },
          },
        },
      },
    });

    if (!userWithFavorites) {
      // اگر کاربر پیدا نشد، یک آرایه خالی برگردان
      return NextResponse.json([]);
    }

    // محاسبه امتیاز میانگین برای هر فروشگاه
    const stores = userWithFavorites.favoriteStores.map((store) => {
      const ratingCount = store.ratings.length;
      const avgRating =
        ratingCount > 0
          ? store.ratings.reduce((acc, r) => acc + r.score, 0) / ratingCount
          : 0;
      return { ...store, avgRating, ratingCount, isFavorited: true };
    });

    return NextResponse.json(stores);
  } catch (error) {
    console.error("[FAVORITES_GET_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
