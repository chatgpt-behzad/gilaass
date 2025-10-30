// مسیر: src/app/api/markets/[city]/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ۱. تایپ ورودی تابع GET را برای سازگاری با Next.js 15 اصلاح می‌کنیم
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ city: string }> }
) {
  try {
    // ۲. ابتدا Promise را await می‌کنیم تا به مقدار پارامترها دسترسی پیدا کنیم
    const { city } = await params;

    if (!city) {
      return NextResponse.json(
        { message: "City parameter is required" },
        { status: 400 }
      );
    }

    const decodedCity = decodeURIComponent(city);

    const storesInCity = await prisma.store.findMany({
      where: {
        city: decodedCity,
      },
      // فقط فیلدهای مورد نیاز را include می‌کنیم
      include: {
        ratings: {
          select: {
            score: true,
          },
        },
      },
    });

    if (storesInCity.length === 0) {
      return NextResponse.json(
        { marketRating: 0, stores: [] },
        { status: 200 }
      );
    }

    const storesWithAverageRating = storesInCity.map((store) => {
      const totalRating = store.ratings.reduce(
        (acc, rating) => acc + rating.score,
        0
      );
      const ratingCount = store.ratings.length; // تعداد آرا
      const averageRating = ratingCount > 0 ? totalRating / ratingCount : 0;

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { ratings, ...storeWithoutRatings } = store;
      return {
        ...storeWithoutRatings,
        averageRating: parseFloat(averageRating.toFixed(1)),
        ratingCount: ratingCount, // استفاده از متغیر تعریف شده
      };
    });

    const ratedStores = storesWithAverageRating.filter(
      (store) => store.ratingCount > 0 // فقط فروشگاه‌هایی که امتیاز دارند
    );

    const totalMarketRating = ratedStores.reduce(
      (acc, store) => acc + store.averageRating,
      0
    );

    const marketRating =
      ratedStores.length > 0 ? totalMarketRating / ratedStores.length : 0;

    return NextResponse.json({
      marketRating: parseFloat(marketRating.toFixed(1)),
      stores: storesWithAverageRating,
    });
  } catch (error) {
    console.error("[API_MARKET_ERROR]", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
