// مسیر: src/components/dashboard/views/MyOrdersView.tsx

"use client";

import { useEffect, useState, Fragment, useMemo, useCallback } from "react";
import toast from "react-hot-toast";
import { Star, ChevronDown, ChevronUp, History, RotateCw } from "lucide-react";
import RatingForm from "@/components/RatingForm";
import OrderDetailsRow from "@/components/dashboard/OrderDetailsRow";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { OrderStatus, PaymentStatus, UnitType } from "@prisma/client";

// ===== شروع تغییر: به‌روزرسانی نوع داده‌ها =====
interface OrderRating {
  score: number;
  comment: string | null;
}
interface OrderSurpriseBagStore {
  id: string;
  name: string;
}
interface OrderSurpriseBag {
  id: string;
  name: string;
  unitType: UnitType; // واحد محصول اضافه شد
  store: OrderSurpriseBagStore;
}
interface Order {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  quantityOrdered: number; // مقدار سفارش اضافه شد
  totalAmountPaid: number | null; // مبلغ نهایی اضافه شد
  transactionId?: string | null;
  createdAt: string;
  updatedAt: string;
  surpriseBag: OrderSurpriseBag;
  rating: OrderRating | null;
}

const unitLabels: Record<UnitType, string> = {
  COUNT: "عدد",
  KILOGRAM: "کیلوگرم",
  METER: "متر",
};
// ===== پایان تغییر =====

const StatusBadge = ({ status }: { status: OrderStatus }) => {
  // ... (کد بدون تغییر)
  const statusMap: Record<OrderStatus, { text: string; className: string }> = {
    RESERVED: {
      text: "آماده تحویل",
      className: "bg-yellow-100 text-yellow-800",
    },
    COLLECTED: { text: "تحویل شده", className: "bg-green-100 text-green-800" },
    CANCELLED: { text: "لغو شده", className: "bg-red-100 text-red-800" },
  };
  const currentStatus = statusMap[status] || {
    text: "نامشخص",
    className: "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${currentStatus.className}`}
    >
      {currentStatus.text}
    </span>
  );
};

const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
  // ... (کد بدون تغییر)
  const statusMap: Record<PaymentStatus, { text: string; className: string }> =
    {
      PAID: { text: "پرداخت موفق", className: "bg-green-100 text-green-800" },
      PENDING: {
        text: "در انتظار پرداخت",
        className: "bg-gray-200 text-gray-800",
      },
      FAILED: { text: "پرداخت ناموفق", className: "bg-red-200 text-red-800" },
    };
  const currentStatus = statusMap[status] || {
    text: "نامشخص",
    className: "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${currentStatus.className}`}
    >
      {currentStatus.text}
    </span>
  );
};

export default function MyOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [ratingOrder, setRatingOrder] = useState<Order | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");

  const fetchOrders = useCallback(async (isInitialLoad = false) => {
    // ... (منطق fetch بدون تغییر)
    if (isInitialLoad) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }
    try {
      const response = await fetch("/api/orders/my-orders");
      if (response.ok) {
        const data: Order[] = await response.json();
        setOrders(data);
      } else {
        throw new Error("Failed to fetch orders");
      }
    } catch (error) {
      toast.error((error as Error).message || "خطا در ارتباط با سرور");
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      } else {
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchOrders(true);
  }, [fetchOrders]);

  const handleRatingSuccess = useCallback(() => {
    fetchOrders(false);
    setRatingOrder(null);
  }, [fetchOrders]);

  const toggleDetails = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const filteredOrders = useMemo(() => {
    if (filter === "ALL") return orders;
    return orders.filter((order) => order.status === filter);
  }, [orders, filter]);

  const renderMobileContent = () => {
    // ... (منطق loading و empty بدون تغییر)
    if (loading && orders.length === 0)
      return <p className="text-center py-8">در حال بارگذاری سفارش‌ها...</p>;
    if (filteredOrders.length === 0)
      return (
        <p className="text-center py-8 text-gray-500">
          هیچ سفارشی با این فیلتر یافت نشد.
        </p>
      );

    return (
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <div
            key={order.id}
            className="bg-gray-50 dark:bg-gray-800/50 rounded-lg border p-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold">{order.surpriseBag.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  از: {order.surpriseBag.store.name}
                </p>
                {/* ===== شروع تغییر: افزودن مقدار و مبلغ ===== */}
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 space-y-1">
                  <p>
                    مقدار:{" "}
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      {order.quantityOrdered}{" "}
                      {unitLabels[order.surpriseBag.unitType]}
                    </span>
                  </p>
                  <p>
                    مبلغ کل:{" "}
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      {(order.totalAmountPaid || 0).toLocaleString("fa-IR")}{" "}
                      تومان
                    </span>
                  </p>
                </div>
                {/* ===== پایان تغییر ===== */}
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-dashed flex justify-between items-center">
              {/* ... (بقیه کد بدون تغییر) ... */}
              {order.status === "COLLECTED" &&
              order.paymentStatus === "PAID" ? (
                order.rating ? (
                  <div className="flex items-center">
                    <Star
                      size={16}
                      className="ml-1 fill-yellow-400 text-yellow-400"
                    />
                    <span className="text-sm">
                      امتیاز شما: {order.rating.score}
                    </span>
                  </div>
                ) : (
                  <Button
                    variant="link"
                    className="p-0 h-auto text-blue-600"
                    onClick={() => setRatingOrder(order)}
                  >
                    ثبت امتیاز
                  </Button>
                )
              ) : (
                <div />
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleDetails(order.id)}
                className="text-sm"
              >
                {expandedOrderId === order.id ? "بستن جزئیات" : "جزئیات سفارش"}
                {expandedOrderId === order.id ? (
                  <ChevronUp className="h-4 w-4 mr-1" />
                ) : (
                  <ChevronDown className="h-4 w-4 mr-1" />
                )}
              </Button>
            </div>
            {expandedOrderId === order.id && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <OrderDetailsRow order={order} userType="customer" />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        {/* ... (کد هدر بدون تغییر) ... */}
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 p-3 rounded-lg">
            <History className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              تاریخچه سفارش‌ها
            </h1>
            <p className="text-muted-foreground mt-1">
              سفارش‌های قبلی و وضعیت آن‌ها را در اینجا مشاهده و مدیریت کنید.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => fetchOrders(false)}
          disabled={isRefreshing || loading}
        >
          <RotateCw
            className={cn(
              "h-4 w-4",
              (isRefreshing || loading) && "animate-spin"
            )}
          />
        </Button>
      </div>

      <div className="bg-white p-4 md:p-6 rounded-lg shadow-md border">
        {/* ... (کد فیلترها بدون تغییر) ... */}
        <div className="flex items-center gap-2 mb-4 border-b pb-4 flex-wrap">
          {(["ALL", "RESERVED", "COLLECTED", "CANCELLED"] as const).map(
            (statusValue) => (
              <Button
                key={statusValue}
                variant={filter === statusValue ? "default" : "outline"}
                onClick={() => setFilter(statusValue)}
                className="text-xs sm:text-sm"
              >
                {statusValue === "ALL" && "همه"}
                {statusValue === "RESERVED" && "آماده تحویل"}
                {statusValue === "COLLECTED" && "تحویل شده"}
                {statusValue === "CANCELLED" && "لغو شده"}
              </Button>
            )
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 uppercase">
                  محصول
                </th>
                <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 uppercase">
                  فروشگاه
                </th>
                {/* ===== شروع تغییر: افزودن ستون‌های جدید ===== */}
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  مقدار
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  مبلغ کل
                </th>
                {/* ===== پایان تغییر ===== */}
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  وضعیت تحویل
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  وضعیت پرداخت
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  امتیازدهی
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  جزئیات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <Fragment key={order.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap font-semibold">
                      {order.surpriseBag.name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                      {order.surpriseBag.store.name}
                    </td>
                    {/* ===== شروع تغییر: نمایش داده‌های جدید ===== */}
                    <td className="px-4 py-4 whitespace-nowrap text-center font-mono">
                      {order.quantityOrdered}{" "}
                      {unitLabels[order.surpriseBag.unitType]}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-center font-mono">
                      {(order.totalAmountPaid || 0).toLocaleString("fa-IR")} ت
                    </td>
                    {/* ===== پایان تغییر ===== */}
                    <td className="px-4 py-4 whitespace-nowrap text-center">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-center">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-center">
                      {/* ... (بقیه کد امتیازدهی بدون تغییر) ... */}
                      {order.status === "COLLECTED" &&
                      order.paymentStatus === "PAID" ? (
                        order.rating ? (
                          <div className="flex items-center justify-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={18}
                                className={
                                  i < (order.rating?.score || 0)
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }
                              />
                            ))}
                          </div>
                        ) : (
                          <button
                            onClick={() => setRatingOrder(order)}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                          >
                            ثبت امتیاز
                          </button>
                        )
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => toggleDetails(order.id)}
                        className="text-gray-500 hover:text-gray-800 p-1 rounded-full hover:bg-gray-200"
                      >
                        {expandedOrderId === order.id ? (
                          <ChevronUp size={20} />
                        ) : (
                          <ChevronDown size={20} />
                        )}
                      </button>
                    </td>
                  </tr>
                  {expandedOrderId === order.id && (
                    <tr>
                      <td colSpan={8} className="p-0">
                        <OrderDetailsRow order={order} userType="customer" />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden">{renderMobileContent()}</div>
      </div>

      {ratingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">
                  امتیاز به: {ratingOrder.surpriseBag.name}
                </h3>
                <button
                  onClick={() => setRatingOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              <RatingForm
                orderId={ratingOrder.id}
                onRatingSuccess={handleRatingSuccess}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
