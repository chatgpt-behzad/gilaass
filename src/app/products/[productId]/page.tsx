// مسیر: src/app/products/[productId]/page.tsx

"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ImageSlider from "@/components/ImageSlider";
import { Clock, Tag, Loader2 } from "lucide-react";
import ReserveButton from "./ReserveButton";
//import type { UnitType } from "@prisma/client"; // ۱. UnitType را ایمپورت می‌کنیم

// --- شروع تغییر اصلی در تعریف تایپ ---
type SurpriseBagDetails = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number;
  imageUrls: string[];
  pickupStartTime?: string;
  pickupEndTime?: string;
  store: { id: string; name: string };
  // فیلدهای زیر اضافه شدند تا با کامپوننت ReserveButton هماهنگ باشند
  availableUnits: number;
  unitType: "COUNT" | "KILOGRAM" | "METER";
};
// --- پایان تغییر اصلی ---

function isError(error: unknown): error is Error {
  return error instanceof Error;
}

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.productId as string;

  const [product, setProduct] = useState<SurpriseBagDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      setError("شناسه محصول نامعتبر است.");
      return;
    }

    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${productId}/public`);
        if (!res.ok) {
          const errorData = await res
            .json()
            .catch(() => ({ message: "محصول مورد نظر یافت نشد." }));
          throw new Error(errorData.message || "محصول مورد نظر یافت نشد.");
        }
        // داده‌های دریافتی از API حالا با تایپ جدید ما مطابقت دارند
        const data: SurpriseBagDetails = await res.json();
        setProduct(data);
      } catch (err: unknown) {
        if (isError(err)) {
          setError(err.message);
        } else {
          setError("یک خطای ناشناخته رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const formatPickupTime = (start?: string, end?: string): string => {
    if (!start || !end) return "زمان تحویل مشخص نشده";
    const options: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    };
    const startDate = new Date(start);
    const endDate = new Date(end);
    const day = new Intl.DateTimeFormat("fa-IR", { weekday: "long" }).format(
      startDate
    );
    return `${day} از ساعت ${startDate.toLocaleTimeString(
      "fa-IR",
      options
    )} تا ${endDate.toLocaleTimeString("fa-IR", options)}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin h-10 w-10 text-gray-500" />
        <p className="mr-4">در حال بارگذاری اطلاعات محصول...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-red-500">خطا</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <Link
          href="/"
          className="text-blue-500 hover:underline mt-4 inline-block"
        >
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-gray-700">محصول یافت نشد</h1>
        <p className="mt-2 text-gray-600">
          متاسفانه محصول مورد نظر شما یافت نشد.
        </p>
        <Link
          href="/"
          className="text-blue-500 hover:underline mt-4 inline-block"
        >
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  return (
    <div dir="rtl" className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto max-w-4xl">
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="p-4">
              <ImageSlider urls={product.imageUrls} />
            </div>
            <div className="p-6 flex flex-col">
              <h1 className="text-3xl font-extrabold text-gray-900">
                {product.name}
              </h1>
              <Link
                href={`/stores/${product.store.id}`}
                className="text-md text-blue-600 hover:underline mt-1"
              >
                از فروشگاه: {product.store.name}
              </Link>
              <p className="text-gray-600 mt-4 flex-grow">
                {product.description || "توضیحات موجود نیست."}
              </p>

              <div className="my-4 p-3 bg-blue-50 rounded-lg text-center border border-blue-200">
                <p className="font-semibold text-blue-800 flex items-center justify-center gap-2">
                  <Clock size={18} />{" "}
                  {formatPickupTime(
                    product.pickupStartTime,
                    product.pickupEndTime
                  )}
                </p>
              </div>

              <div className="flex items-baseline my-4">
                <p className="text-2xl font-bold text-red-600 flex items-center gap-1">
                  <Tag size={20} /> {product.price.toLocaleString("fa-IR")}{" "}
                  تومان
                </p>
                <p className="text-md text-gray-400 line-through mr-3">
                  {product.originalPrice.toLocaleString("fa-IR")} تومان
                </p>
              </div>
              {/* حالا پراپ product تمام فیلدهای مورد نیاز را دارد */}
              <ReserveButton product={product} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
