// مسیر: src/app/markets/[city]/page.tsx

import Link from "next/link";
import StoreCard from "@/components/StoreCard";
import StarRating from "@/components/StarRating";
import type { Store } from "@prisma/client";

// تعریف نوع داده‌ها برای خوانایی بهتر کد
// این نوع باید با خروجی API شما مطابقت داشته باشد
type StoreWithRating = Store & {
  averageRating: number;
  ratingCount: number;
};

type MarketData = {
  marketRating: number;
  stores: StoreWithRating[];
};

// تابع برای واکشی داده‌ها از API که در سرور اجرا می‌شود
async function getMarketData(city: string): Promise<MarketData> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  // ما نام شهر را encode می‌کنیم تا برای URL امن باشد
  const encodedCity = encodeURIComponent(city);
  const res = await fetch(`${apiUrl}/api/markets/${encodedCity}`, {
    cache: "no-store", // برای اطمینان از دریافت داده‌های تازه در هر بار بازدید
  });

  if (!res.ok) {
    // این خطا در صورت بروز مشکل در API، در لاگ سرور نمایش داده می‌شود
    throw new Error(`Failed to fetch market data for city: ${city}`);
  }
  return res.json();
}

// کامپوننت اصلی صفحه که یک کامپوننت سرور است
export default async function MarketPage(props: { params: Promise<{ city: string }> }) {
  // استفاده از props.params.city برای سازگاری با Next.js 15
  const decodedCity = decodeURIComponent((await props.params).city);
  const { marketRating, stores } = await getMarketData(decodedCity);

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-8 p-6 bg-white rounded-lg shadow-md border">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          بازارچه {decodedCity}
        </h1>
        <p className="text-lg text-gray-600 mb-4">
          کیفیت و رقابت را در فروشگاه‌های شهر خود تجربه کنید.
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xl font-semibold text-gray-700">
            امتیاز کلی بازارچه:
          </span>
          <div className="flex items-center gap-1" dir="ltr">
            {/* در اینجا فقط امتیاز را نمایش می‌دهیم و نیازی به ارسال تابع setRating نیست */}
            <StarRating rating={marketRating} disabled />
            <span className="text-xl font-bold text-yellow-500">
              {marketRating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>
      {stores && stores.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {stores.map((store) => (
            // استفاده از key منحصر به فرد برای هر آیتم لیست
            (<StoreCard key={store.id} store={store} />)
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <p className="text-xl text-gray-500">
            در حال حاضر فروشگاهی در بازارچه «{decodedCity}» ثبت نشده است.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-lg text-blue-600 hover:underline"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
      )}
    </main>
  );
}
