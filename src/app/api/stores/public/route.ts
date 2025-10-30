// مسیر: src/app/api/stores/public/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma, Store, Rating } from "@prisma/client";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

// تعریف نوع داده برای فروشگاه که از کوئری خام دیتابیس برمی‌گردد
interface StoreFromDb extends Store {
  distance: number | null;
  avgRating: number | null;
  ratingCount: number | null;
}

// تعریف نوع داده برای فروشگاه با جزئیات کامل که به کلاینت ارسال می‌شود
interface StoreWithDetails extends Store {
  avgRating: number;
  ratingCount: number;
  isFavorited: boolean;
  distance?: number | null;
  ratings: Omit<Rating, "orderId">[]; // Omit orderId if not needed on client
}

// تعریف نوع داده برای پاسخ نهایی API
interface StoresPublicResponse {
  stores: StoreWithDetails[];
  center: [number, number] | null;
}

export async function GET(
  request: Request
): Promise<NextResponse<StoresPublicResponse | { message: string }>> {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    // واکشی ID فروشگاه‌های مورد علاقه کاربر (در صورت لاگین بودن)
    let favoriteStoreIds: string[] = [];
    if (userId) {
      const userWithFavorites = await prisma.user.findUnique({
        where: { id: userId },
        select: { favoriteStores: { select: { id: true } } },
      });
      if (userWithFavorites) {
        favoriteStoreIds = userWithFavorites.favoriteStores.map(
          (store) => store.id
        );
      }
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const categoryId = searchParams.get("categoryId");
    const city = searchParams.get("city");
    const province = searchParams.get("province");

    // حالت جستجو بر اساس موقعیت مکانی
    if (lat && lng) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      const categoryWhereClause = categoryId
        ? Prisma.sql`WHERE s."categoryId" = ${categoryId}`
        : Prisma.sql``;

      // کوئری خام برای محاسبه فاصله و رتبه میانگین
      const storesFromDb = await prisma.$queryRaw<StoreFromDb[]>`
        SELECT s.*,
          ( 6371 * acos(LEAST(1.0, cos(radians(${latitude})) * cos(radians(s.latitude)) * cos(radians(s.longitude) - radians(${longitude})) + sin(radians(${latitude})) * sin(radians(s.latitude))))) AS distance,
          COALESCE(avg_ratings.avg_score, 0) AS "avgRating",
          COALESCE(avg_ratings.rating_count, 0) AS "ratingCount"
        FROM "Store" s
        LEFT JOIN (
          SELECT "storeId", AVG(score) as avg_score, CAST(COUNT(id) AS INTEGER) as rating_count
          FROM "Rating" GROUP BY "storeId"
        ) avg_ratings ON s.id = avg_ratings."storeId"
        ${categoryWhereClause}
        ORDER BY distance ASC;
      `;

      const storesResult: StoreWithDetails[] = storesFromDb.map((store) => ({
        ...store,
        ratings: [], // کوئری خام اطلاعات کامل رتبه‌بندی را نمی‌آورد
        avgRating: store.avgRating ? Number(store.avgRating.toFixed(1)) : 0,
        ratingCount: store.ratingCount ? Number(store.ratingCount) : 0,
        isFavorited: favoriteStoreIds.includes(store.id),
        distance: store.distance ? Number(store.distance.toFixed(2)) : null,
      }));
      return NextResponse.json({ stores: storesResult, center: null });
    }

    // حالت جستجوی عادی (بر اساس فیلترها)
    const where: Prisma.StoreWhereInput = {};
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (city) where.city = { contains: city, mode: "insensitive" };
    if (province) where.province = { contains: province, mode: "insensitive" };
    if (categoryId) where.categoryId = categoryId;

    const storesFromDb = await prisma.store.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        // فیلد updatedAt از select حذف شد
        ratings: {
          select: {
            id: true,
            score: true,
            comment: true,
            createdAt: true,
            userId: true,
            storeId: true,
          },
        },
      },
    });

    let mapCenter: [number, number] | null = null;

    if (storesFromDb.length > 0) {
      const avgLat =
        storesFromDb.reduce((sum, store) => sum + store.latitude, 0) /
        storesFromDb.length;
      const avgLng =
        storesFromDb.reduce((sum, store) => sum + store.longitude, 0) /
        storesFromDb.length;
      mapCenter = [avgLat, avgLng];
    }

    const storesWithDetails: StoreWithDetails[] = storesFromDb.map((store) => {
      const ratingCount = store.ratings.length;
      const avgRating =
        ratingCount > 0
          ? store.ratings.reduce((acc, r) => acc + r.score, 0) / ratingCount
          : 0;

       
      const { ratings, ...storeData } = store;
      return {
        ...storeData,
        ratings: ratings.map(({ ...r }) => ({ ...r })), // Pass full rating objects
        avgRating: parseFloat(avgRating.toFixed(1)),
        ratingCount,
        isFavorited: favoriteStoreIds.includes(store.id),
      };
    });

    return NextResponse.json({ stores: storesWithDetails, center: mapCenter });
  } catch (error) {
    console.error("PUBLIC_STORES_GET_ERROR", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
