// مسیر: src/components/dashboard/views/VendorDashboardView.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { useChannel } from "ably/react"; // ✅ ایمپورت هوک اصلی از Ably
import { NOTIFICATION_CHANNEL } from "@/lib/ably-constants"; // ✅ ایمپورت نام کانال از فایل مشترک
import type { OrderStatus, PaymentStatus, UnitType } from "@prisma/client";
import { LayoutDashboard, Loader2 } from "lucide-react";
import VendorStatCards from "../vendor/VendorStatCards";
import VendorAnalyticsSection from "../vendor/VendorAnalyticsSection";
import RecentOrdersTable from "../vendor/RecentOrdersTable";

// --- تعریف انواع داده برای خوانایی و ایمنی کد ---

interface UserInfo {
  name: string | null;
  email: string | null;
}
interface SurpriseBagInfo {
  id: string;
  name: string;
  unitType: UnitType;
  store: { id: string; name: string };
}
interface Order {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  quantityOrdered: number;
  totalAmountPaid: number | null;
  user: UserInfo;
  surpriseBag: SurpriseBagInfo;
  createdAt: string;
  updatedAt: string;
  transactionId?: string | null;
  // فیلدهای ارسال محصول
  shippingMethod?: "IN_PERSON" | "TIPAX" | null;
  province?: string | null;
  city?: string | null;
  address?: string | null;
  postalCode?: string | null;
  recipientMobile?: string | null;
}
interface ProductPopularity {
  name: string;
  count: number;
}
interface SalesChartDataPoint {
  date: string;
  total: number;
}
interface VendorStats {
  totalSales: number;
  totalProductsSold: number;
  pendingPayout: number;
  totalCommissionPaid: number;
  totalSettledAmount: number;
  conversionRate: string;
  popularProducts: ProductPopularity[];
  salesChartData: SalesChartDataPoint[];
}
interface OrdersApiResponse {
  data: Order[];
  total: number;
}
interface ErrorWithMessage {
  message: string;
}
function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return typeof error === "object" && error !== null && "message" in error;
}
type TimeRange = "7d" | "30d" | "this_month";

// --- کامپوننت اصلی ---

export default function VendorDashboardView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>("7d");
  const [isChartLoading, setChartLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const PAGE_SIZE = 5;

  // تابع برای واکشی تمام داده‌های داشبورد
  const fetchDashboardData = useCallback(
    async (
      range: TimeRange,
      page: number = 1,
      initialLoad: boolean = false
    ) => {
      if (initialLoad) {
        setLoading(true);
        setIsOrdersLoading(true);
        setChartLoading(true);
      } else if (page === 1 && range !== timeRange) {
        // اگر فقط بازه زمانی تغییر کرد، آمار و نمودار دوباره لود می‌شوند
        setChartLoading(true);
        setIsOrdersLoading(true);
      } else {
        // اگر فقط صفحه تغییر کرد، فقط لیست سفارش‌ها لود می‌شود
        setIsOrdersLoading(true);
      }

      try {
        // آمار فقط در بارگذاری اولیه یا تغییر بازه زمانی واکشی می‌شود
        if (initialLoad || range !== timeRange) {
          const statsRes = await fetch(`/api/vendor/stats?range=${range}`);
          if (!statsRes.ok) throw new Error("خطا در دریافت آمار فروش");
          const statsData: VendorStats = await statsRes.json();
          setStats(statsData);
        }

        // لیست سفارش‌ها همیشه واکشی می‌شود
        const ordersRes = await fetch(
          `/api/orders/vendor?page=${page}&limit=${PAGE_SIZE}`
        );
        if (!ordersRes.ok) throw new Error("خطا در دریافت لیست سفارش‌ها");
        const ordersData: OrdersApiResponse = await ordersRes.json();
        setOrders(ordersData.data);
        setTotalPages(Math.ceil(ordersData.total / PAGE_SIZE));
      } catch (error: unknown) {
        toast.error(
          isErrorWithMessage(error)
            ? error.message
            : "خطا در دریافت اطلاعات داشبورد"
        );
      } finally {
        if (initialLoad) setLoading(false);
        setChartLoading(false);
        setIsOrdersLoading(false);
      }
    },
    [timeRange] // وابستگی به timeRange برای مقایسه در فراخوانی بعدی
  );

  // واکشی اولیه داده‌ها و گوش دادن به تغییرات صفحه و بازه زمانی
  useEffect(() => {
    fetchDashboardData(timeRange, currentPage, true);
  }, [timeRange, currentPage, fetchDashboardData]);

  // ✅ بخش اصلی جایگزینی: گوش دادن به نوتیفیکیشن‌های Ably
  useChannel(NOTIFICATION_CHANNEL, "new-order", (message) => {
    // در اینجا می‌توانید چک کنید که نوتیفیکیشن مربوط به فروشگاه همین کاربر است یا نه
    // const storeId = message.data.storeId;
    // if (storeId === session.user.storeId) { ... }

    toast.success(message.data.message || "یک سفارش جدید ثبت شد!", {
      icon: "🎉",
    });
    // به‌روزرسانی داده‌های داشبورد
    fetchDashboardData(timeRange, currentPage);
  });

  // تابع برای تغییر وضعیت سفارش به "تحویل شده"
  const handleUpdateStatus = async (orderId: string) => {
    setIsOrdersLoading(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/collect`, {
        method: "PATCH",
      });
      if (!response.ok) {
        const responseData: { error?: string } = await response
          .json()
          .catch(() => ({}));
        throw new Error(responseData.error || "خطا در به‌روزرسانی وضعیت");
      }
      toast.success("وضعیت سفارش با موفقیت به 'تحویل شده' تغییر کرد.");
      fetchDashboardData(timeRange, currentPage);
    } catch (err: unknown) {
      toast.error(
        isErrorWithMessage(err) ? err.message : "خطای ناشناخته در به‌روزرسانی"
      );
      setIsOrdersLoading(false); // در صورت خطا، لودینگ را متوقف کن
    }
  };

  // نمایش لودر برای بارگذاری اولیه کل صفحه
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <Loader2 className="animate-spin text-primary h-12 w-12" />
      </div>
    );
  }

  // محاسبه تعداد سفارش‌های آماده تحویل
  const pendingPickupCount = orders.filter(
    (o) => o.status === "RESERVED" && o.paymentStatus === "PAID"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="bg-primary/10 p-3 rounded-lg">
          <LayoutDashboard className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">داشبورد فروشگاه</h1>
          <p className="text-muted-foreground mt-1">
            آمار فروش و سفارش‌های خود را در اینجا مشاهده کنید.
          </p>
        </div>
      </div>

      <VendorStatCards stats={stats} orderCount={pendingPickupCount} />

      <VendorAnalyticsSection
        stats={stats}
        timeRange={timeRange}
        setTimeRange={(newRange) => {
          setTimeRange(newRange);
          setCurrentPage(1); // با تغییر بازه، به صفحه اول برگرد
        }}
        isChartLoading={isChartLoading}
      />

      <RecentOrdersTable
        orders={orders}
        onUpdateStatus={handleUpdateStatus}
        isLoading={isOrdersLoading}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
      />
    </div>
  );
}