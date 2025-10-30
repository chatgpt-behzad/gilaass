// مسیر: src/app/page.tsx

import Link from "next/link";
import Image from "next/image";
import StoreContainer from "@/components/StoreContainer";
import { prisma } from "@/lib/prisma";
import type { Store, Category } from "@prisma/client";
import { provinces } from "@/lib/locations";

// این تایپ‌ها بدون تغییر باقی می‌مانند
export type SerializableStore = Omit<
  Store,
  "createdAt" | "updatedAt" | "city" | "province"
> & {
  createdAt: string;
  updatedAt: string;
  city: string;
  province: string;
  avgRating: number;
  ratingCount: number;
  distance?: number;
  isFavorited?: boolean;
};

type SerializableCategory = Omit<Category, "platformFeePercentage"> & {
  platformFeePercentage: string | null;
};

async function getCategories(): Promise<SerializableCategory[]> {
  try {
    const categoriesFromDb = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return categoriesFromDb.map((category) => ({
      ...category,
      platformFeePercentage: category.platformFeePercentage
        ? category.platformFeePercentage.toString()
        : null,
    }));
  } catch (error) {
    console.error("Failed to fetch categories", error);
    return [];
  }
}

async function getInitialStores(): Promise<SerializableStore[]> {
  return []; // در بارگذاری اولیه، لیستی نمایش داده نمی‌شود.
}

export default async function Home() {
  const initialStores = await getInitialStores();
  const categories = await getCategories();

  return (
    <div>
      {/* ===== شروع بخش بهینه‌شده ===== */}
      <div
        className="relative pt-24 pb-12"
        style={{
          // استفاده از گرادیان CSS به جای تصویر برای بارگیری آنی
          background: "linear-gradient(105deg, #0d1226, #1a2a52 50%, #02634d)",
        }}
      >
        {/* یک لایه نیمه‌شفاف برای خوانایی بهتر متن */}
        <div className="absolute inset-0 bg-black/20"></div>

        <div className="relative z-10">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl drop-shadow-lg">
                <span className="text-red-400">از نزدیک‌ترین‌ها بخر،</span>{" "}
                بهترین‌ها رو ببر
              </h1>
              <p className="mt-3 max-w-md mx-auto text-base text-gray-200 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl drop-shadow">
                محصولات باکیفیت فروشگاه‌های محلی را در گیلاس کشف کنید و از خرید
                خود لذت ببرید.
              </p>
            </div>
            <StoreContainer stores={initialStores} categories={categories} />
          </div>
        </div>
      </div>
      {/* ===== پایان بخش بهینه‌شده ===== */}

      {/* بخش محتوای اصلی با پس‌زمینه عادی (بدون تغییر) */}
      <div className="container mx-auto px-4 py-8">
        <div id="category-slider-container" className="mb-8"></div>
        <div id="store-list-container"></div>

        <div className="my-16">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
            یا استان خود را انتخاب کنید
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {provinces.map((province) => (
              <Link
                href={`/provinces/${encodeURIComponent(province.name)}`}
                key={province.name}
                className="group flex flex-col items-center justify-center p-4 text-center bg-card rounded-xl shadow-sm hover:shadow-lg hover:bg-accent transition-all duration-300 transform hover:-translate-y-1 border"
              >
                <div className="relative h-24 w-24 sm:h-28 sm:w-28 opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                  <Image
                    src={`/provinces/${encodeURIComponent(province.name)}.svg`}
                    alt={`نقشه استان ${province.name}`}
                    className="object-contain"
                    fill
                  />
                </div>
                <span className="mt-3 font-semibold text-card-foreground">
                  {province.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
