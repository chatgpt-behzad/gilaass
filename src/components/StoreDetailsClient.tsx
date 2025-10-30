// مسیر: src/components/StoreDetailsClient.tsx

"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import ImageSlider from "./ImageSlider";
import StarRating from "./StarRating";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import FavoriteToggleButton from "./FavoriteToggleButton";
import { Input } from "@/components/ui/input";
import type { DetailedStore } from "@/app/stores/[storeId]/page";
// ===== شروع تغییر =====
// ایمپورت UnitType از پریزما حذف می‌شود
// import type { UnitType } from "@prisma/client";

// تایپ محلی برای unitType تعریف می‌کنیم
type LocalUnitType = "COUNT" | "KILOGRAM" | "METER";
// ===== پایان تغییر =====

interface SurpriseBagLocal {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number;
  unitType: LocalUnitType; // از تایپ محلی استفاده می‌کنیم
  availableUnits: number;
  imageUrls: string[];
  pickupStartTime?: string | null;
  pickupEndTime?: string | null;
}

const formatPickupTime = (
  start?: string | null,
  end?: string | null
): string => {
  if (!start || !end) return "زمان تحویل مشخص نشده";
  try {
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
    const startTime = startDate.toLocaleTimeString("fa-IR", options);
    const endTime = endDate.toLocaleTimeString("fa-IR", options);
    return `${day} از ساعت ${startTime} تا ${endTime}`;
  } catch (error) {
    console.error("Error formatting pickup time:", error);
    return "زمان نامعتبر";
  }
};

// دیکشنری حالا از تایپ محلی استفاده می‌کند
const unitLabels: Record<LocalUnitType, string> = {
  COUNT: "عدد",
  KILOGRAM: "کیلوگرم",
  METER: "متر",
};

export default function StoreDetailsClient({
  store,
}: {
  store: DetailedStore;
}) {
  const { status } = useSession();
  const router = useRouter();
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [loadingBagId, setLoadingBagId] = useState<string | null>(null);

  const handleQuantityChange = (bagId: string, value: string) => {
    if (value === "") {
      setQuantities((prev) => ({ ...prev, [bagId]: 0 }));
      return;
    }
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setQuantities((prev) => ({ ...prev, [bagId]: numValue }));
    }
  };

  const handleReserve = async (bag: SurpriseBagLocal) => {
    if (status !== "authenticated") {
      toast.error("برای رزرو کردن، لطفا ابتدا وارد شوید.");
      router.push("/auth");
      return;
    }

    const quantityOrdered =
      quantities[bag.id] || (bag.unitType === "COUNT" ? 1 : 0);

    if (quantityOrdered <= 0 || quantityOrdered > bag.availableUnits) {
      toast.error("مقدار وارد شده معتبر نیست یا از موجودی بیشتر است.");
      return;
    }

    setLoadingBagId(bag.id);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surpriseBagId: bag.id,
          quantityOrdered: quantityOrdered,
        }),
      });
      const responseData: { id?: string; error?: string } =
        await response.json();
      if (!response.ok || responseData.error) {
        throw new Error(responseData.error || "خطا در ثبت سفارش");
      }
      toast.success("سفارش شما ثبت شد! در حال انتقال به صفحه پرداخت...");
      router.push(`/checkout/${responseData.id}`);
    } catch (err) {
      if (err instanceof Error) toast.error(err.message);
      else toast.error("خطایی رخ داد");
      setLoadingBagId(null);
    }
  };

  return (
    <div dir="rtl" className="bg-gray-100 min-h-screen">
      <div className="container mx-auto p-4 md:p-8">
        <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-grow">
              <h1 className="text-4xl font-extrabold text-gray-800">
                {store.name}
              </h1>
              {store.ratingCount != null && store.ratingCount > 0 ? (
                <div className="flex items-center mt-3">
                  <StarRating
                    rating={store.avgRating || 0}
                    setRating={() => {}}
                    disabled={true}
                  />
                  <span className="text-sm text-gray-600 mr-2">
                    ({store.ratingCount} نظر)
                  </span>
                </div>
              ) : (
                <p className="text-sm text-gray-500 mt-3">
                  هنوز امتیازی ثبت نشده است
                </p>
              )}
              <p className="text-lg text-gray-600 mt-2">{store.address}</p>
            </div>
            <div className="flex-shrink-0">
              <FavoriteToggleButton
                storeId={store.id}
                initialIsFavorited={!!store.isFavorited}
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold mb-6">پیشنهادهای ویژه موجود</h2>
          {store.surpriseBags && store.surpriseBags.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {store.surpriseBags.map((bag) => (
                <div
                  key={bag.id}
                  className="bg-white rounded-lg shadow-md flex flex-col"
                >
                  <ImageSlider urls={bag.imageUrls} />
                  <div className="p-5 flex flex-col justify-between flex-grow">
                    <div>
                      <h3 className="text-xl font-bold">{bag.name}</h3>
                      <p className="text-gray-500 my-2 text-sm">
                        {bag.description || "توضیحات موجود نیست."}
                      </p>
                      <div className="my-4 p-3 bg-blue-50 rounded-lg text-center">
                        <p className="font-semibold text-blue-800 text-sm">
                          {formatPickupTime(
                            bag.pickupStartTime,
                            bag.pickupEndTime
                          )}
                        </p>
                      </div>
                      <div className="flex items-center my-3">
                        <p className="text-lg font-semibold text-red-500">
                          {bag.price.toLocaleString("fa-IR")} تومان
                        </p>
                        <p className="text-sm text-gray-500 line-through mr-3">
                          {bag.originalPrice.toLocaleString("fa-IR")} تومان
                        </p>
                      </div>
                      <p className="text-sm text-gray-700">
                        <span className="font-bold">
                          {bag.availableUnits.toLocaleString("fa-IR")}
                        </span>{" "}
                        {unitLabels[bag.unitType as LocalUnitType]} باقی مانده
                      </p>
                    </div>

                    {bag.availableUnits > 0 && bag.unitType !== "COUNT" && (
                      <div className="mt-4">
                        <label
                          htmlFor={`quantity-${bag.id}`}
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          مقدار مورد نظر (
                          {unitLabels[bag.unitType as LocalUnitType]})
                        </label>
                        <Input
                          id={`quantity-${bag.id}`}
                          type="number"
                          value={quantities[bag.id] || ""}
                          onChange={(e) =>
                            handleQuantityChange(bag.id, e.target.value)
                          }
                          step={
                            bag.unitType === "KILOGRAM" ||
                            bag.unitType === "METER"
                              ? "0.1"
                              : "1"
                          }
                          min={
                            bag.unitType === "KILOGRAM" ||
                            bag.unitType === "METER"
                              ? "0.1"
                              : "1"
                          }
                          max={bag.availableUnits}
                          className="text-center font-bold"
                          placeholder="مقدار را وارد کنید"
                        />
                      </div>
                    )}

                    <button
                      onClick={() => handleReserve(bag as SurpriseBagLocal)}
                      disabled={
                        loadingBagId === bag.id || bag.availableUnits <= 0
                      }
                      className="w-full mt-4 bg-green-500 text-white font-bold py-2 px-4 rounded hover:bg-green-600 transition-colors disabled:bg-gray-400"
                    >
                      {bag.availableUnits <= 0 ? (
                        "تمام شد"
                      ) : loadingBagId === bag.id ? (
                        <Loader2 className="animate-spin mx-auto" />
                      ) : (
                        "رزرو کن"
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center bg-white p-8 rounded-lg shadow-md text-gray-500">
              .متاسفانه در حال حاضر پیشنهاد ویژه موجود نیست!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
