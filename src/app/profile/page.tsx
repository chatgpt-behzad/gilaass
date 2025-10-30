"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useState, useEffect } from "react";
import StarRating from "@/components/StarRating";
import RatingForm from "@/components/RatingForm";

// تعریف نوع داده‌ها
type Rating = {
  id: string;
  score: number;
  comment: string | null;
};
type Order = {
  id: string;
  status: string;
  createdAt: string;
  surpriseBag: {
    name: string;
    price: number;
    store: {
      name: string;
    };
    pickupStartTime?: string;
    pickupEndTime?: string;
  };
  rating: Rating | null;
};

// تابع فرمت زمان
const formatPickupTime = (start?: string, end?: string): string => {
  if (!start || !end) return "زمان تحویل مشخص نشده";
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  };
  const startDate = new Date(start);
  const endDate = new Date(end);
  const day = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(startDate);
  const startTime = startDate.toLocaleTimeString("fa-IR", options);
  const endTime = endDate.toLocaleTimeString("fa-IR", options);
  return `${day}، ساعت ${startTime} تا ${endTime}`;
};

// کامپوننت دکمه خروج
const LogoutButton = () => {
  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: "/login" });
  };
  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 mt-8 font-bold text-white bg-red-500 rounded-md hover:bg-red-700"
    >
      خروج از حساب کاربری
    </button>
  );
};

// کامپوننت اصلی صفحه
export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders/my-orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchOrders();
    }
  }, [status]);

  if (status === "loading") {
    return (
      <div dir="rtl" className="text-center py-20">
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div dir="rtl" className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <h1 className="text-3xl font-bold">پروفایل کاربری</h1>
          <p className="mt-2 text-lg text-gray-700">
            خوش آمدید، {session?.user?.name || session?.user?.email}!
          </p>
          {session?.user?.role === "USER" && (
            <Link
              href="/become-a-vendor"
              className="mt-6 inline-block px-4 py-2 font-bold text-white bg-green-500 rounded-md hover:bg-green-700"
            >
              فروشنده شوید
            </Link>
          )}
          {session?.user?.role === "VENDOR" && (
            <Link
              href="/vendor/dashboard"
              className="mt-6 inline-block px-4 py-2 font-bold text-white bg-purple-500 rounded-md hover:bg-purple-700"
            >
              رفتن به داشبورد فروشگاه
            </Link>
          )}
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-4">تاریخچه رزروهای شما</h2>
          <div className="bg-white p-6 rounded-lg shadow-md">
            {loadingOrders ? (
              <p>در حال بارگذاری سفارش‌ها...</p>
            ) : orders.length > 0 ? (
              <ul className="space-y-6">
                {orders.map((order) => (
                  <li key={order.id} className="border-b pb-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                      <div>
                        <p className="font-bold text-lg">
                          {order.surpriseBag.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          از فروشگاه: {order.surpriseBag.store.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          تاریخ ثبت:{" "}
                          {new Date(order.createdAt).toLocaleDateString(
                            "fa-IR"
                          )}
                        </p>
                        <p className="mt-2 text-sm font-semibold text-blue-700 bg-blue-100 p-2 rounded-md inline-block">
                          زمان تحویل:{" "}
                          {formatPickupTime(
                            order.surpriseBag.pickupStartTime,
                            order.surpriseBag.pickupEndTime
                          )}
                        </p>
                      </div>
                      <div className="text-left mt-4 sm:mt-0">
                        <p className="font-semibold">
                          {order.surpriseBag.price.toLocaleString("fa-IR")}{" "}
                          تومان
                        </p>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            order.status === "RESERVED"
                              ? "bg-yellow-200 text-yellow-800"
                              : order.status === "COLLECTED"
                              ? "bg-green-200 text-green-800"
                              : "bg-red-200 text-red-800"
                          }`}
                        >
                          {order.status === "RESERVED"
                            ? "رزرو شده"
                            : order.status === "COLLECTED"
                            ? "تحویل شده"
                            : "لغو شده"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      {order.status === "COLLECTED" &&
                        (order.rating ? (
                          <div className="p-3 bg-gray-50 rounded-md">
                            <p className="text-sm font-semibold">امتیاز شما:</p>
                            <StarRating
                              rating={order.rating.score}
                              setRating={() => {}}
                              disabled={true}
                            />
                            {order.rating.comment && (
                              <p className="mt-2 text-sm text-gray-600 border-r-2 border-gray-200 pr-2">
                                نظر شما: {order.rating.comment}
                              </p>
                            )}
                          </div>
                        ) : (
                          <RatingForm
                            orderId={order.id}
                            onRatingSuccess={fetchOrders}
                          />
                        ))}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p>شما هنوز هیچ سفارشی ثبت نکرده‌اید.</p>
            )}
          </div>
        </div>

        <div className="text-center">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
