// مسیر: src/components/StoreCard.tsx

"use client";

import Link from "next/link";
import StarRating from "./StarRating";
import FavoriteToggleButton from "./FavoriteToggleButton";
import { CldImage } from "next-cloudinary";
import Image from "next/image";

type StoreCardProps = {
  store: {
    id: string;
    name: string;
    address: string;
    imageUrl?: string | null;
    avgRating?: number;
    ratingCount?: number;
    isFavorited?: boolean;
  };
};

export default function StoreCard({ store }: StoreCardProps) {
  const imageSource = store.imageUrl || "/logo-gilas.png";

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col relative group">
      <div className="absolute top-3 right-3 z-10 opacity-80 group-hover:opacity-100 transition-opacity">
        <FavoriteToggleButton
          storeId={store.id}
          initialIsFavorited={!!store.isFavorited}
        />
      </div>

      <Link href={`/stores/${store.id}`}>
        <div className="relative h-48 w-full">
          {store.imageUrl ? (
            // ===== شروع بهینه‌سازی CldImage =====
            <CldImage
              src={imageSource}
              alt={`تصویر فروشگاه ${store.name}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-110"
              // بهینه‌سازی خودکار کیفیت و فرمت برای کاهش شدید حجم
              quality="auto"
              format="auto"
              // راهنمایی به مرورگر برای دانلود سایز بهینه تصویر
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            />
            // ===== پایان بهینه‌سازی CldImage =====
          ) : (
            // ===== شروع بهینه‌سازی Image (برای لوگوی پیش‌فرض) =====
            <Image
              src={imageSource}
              alt={`لوگوی پیش‌فرض فروشگاه ${store.name}`}
              fill
              className="object-contain p-8 transition-transform duration-300 group-hover:scale-110"
              // راهنمایی به مرورگر برای دانلود سایز بهینه تصویر
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
              quality={75} // تعیین کیفیت برای بهینه‌سازی لوگو
            />
            // ===== پایان بهینه‌سازی Image =====
          )}
        </div>
      </Link>

      <div className="p-4 flex-grow flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-800 truncate">
            {store.name}
          </h3>
          {store.ratingCount && store.ratingCount > 0 ? (
            <div className="flex items-center mt-2">
              <StarRating rating={store.avgRating || 0} disabled={true} />
              <span className="text-xs text-gray-500 mr-2">
                ({store.ratingCount} نظر)
              </span>
            </div>
          ) : (
            <p className="text-xs text-gray-400 mt-2">هنوز امتیازی ثبت نشده</p>
          )}
          <p className="text-gray-600 mt-2 truncate">{store.address}</p>
        </div>
        <Link
          href={`/stores/${store.id}`}
          className="inline-block mt-4 text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md font-semibold text-center transition-colors"
        >
          مشاهده بسته‌ها
        </Link>
      </div>
    </div>
  );
}