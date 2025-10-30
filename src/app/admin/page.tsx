// مسیر: src/app/admin/page.tsx

import { prisma } from "@/lib/prisma";
import { Users, Store, ShoppingCart, DollarSign } from "lucide-react";
import AdminSalesChart from "./AdminSalesChart";
import Link from "next/link";
import CategorySalesPieChart from "./CategorySalesPieChart";
import { Decimal } from "@prisma/client/runtime/library";

// ۱. تایپینگ props برای Next.js 15
interface AdminDashboardPageProps {
  searchParams: Promise<{ range?: "7d" | "30d" | "90d" }>;
}

// ۲. کامپوننت StatCard (بدون تغییر)
const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
    <div className={`p-4 rounded-full ${color}`}>
      <Icon className="text-white" size={24} />
    </div>
    <div className="mr-4">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-3xl font-bold text-gray-800">
        {typeof value === "number" ? value.toLocaleString("fa-IR") : value}
      </p>
    </div>
  </div>
);

async function getPlatformStats(range: "7d" | "30d" | "90d" = "30d") {
  const fromDate = new Date();
  if (range === "7d") fromDate.setDate(fromDate.getDate() - 7);
  else if (range === "90d") fromDate.setDate(fromDate.getDate() - 90);
  else fromDate.setDate(fromDate.getDate() - 30); // Default to 30d

  const [userCount, vendorCount, totalPaidOrders] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "VENDOR" } }),
    prisma.order.findMany({
      where: { paymentStatus: "PAID", createdAt: { gte: fromDate } },
      include: {
        surpriseBag: {
          include: {
            store: {
              include: {
                category: {
                  select: { name: true }, // فقط نام را برای نمودار دایره‌ای نیاز داریم
                },
              },
            },
          },
        },
      },
    }),
  ]);

  let totalRevenueDecimal = new Decimal(0);
  let totalCommissionDecimal = new Decimal(0);
  const dailyCommissionMap: Record<string, Decimal> = {};
  const salesByCategory: Record<string, number> = {};

  for (const order of totalPaidOrders) {
    totalRevenueDecimal = totalRevenueDecimal.add(order.totalAmountPaid || 0);

    // ===== شروع تغییر: استفاده از کارمزد ذخیره شده در سفارش =====
    const feePercentage = order.platformFeePercentage ?? new Decimal(0);
    // ===== پایان تغییر =====

    const orderBasePrice = new Decimal(order.basePrice || 0);
    const orderCommission = orderBasePrice.mul(feePercentage).div(100);
    totalCommissionDecimal = totalCommissionDecimal.add(orderCommission);

    const dateKey = new Date(order.createdAt).toLocaleDateString("fa-IR", {
      month: "short",
      day: "numeric",
    });
    dailyCommissionMap[dateKey] = (
      dailyCommissionMap[dateKey] || new Decimal(0)
    ).add(orderCommission);

    const categoryName = order.surpriseBag?.store?.category?.name || "نامشخص";
    const orderRevenue = Number(order.totalAmountPaid || 0);
    salesByCategory[categoryName] =
      (salesByCategory[categoryName] || 0) + orderRevenue;
  }

  const totalRevenueNumber = Number(totalRevenueDecimal);
  const adminCommission = Number(totalCommissionDecimal);

  const categorySalesData = Object.entries(salesByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const dailyCommissionData = Object.entries(dailyCommissionMap)
    .map(([date, commission]) => ({
      date,
      commission: commission.toNumber(),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    userCount,
    vendorCount,
    totalRevenue: totalRevenueNumber,
    adminCommission,
    dailyCommissionData,
    categorySalesData,
  };
}

export default async function AdminDashboardPage(
  props: AdminDashboardPageProps
) {
  const searchParams = await props.searchParams;
  const range = searchParams.range || "30d";
  const stats = await getPlatformStats(range);

  const timeRanges = [
    { key: "7d", label: "۷ روز" },
    { key: "30d", label: "۳۰ روز" },
    { key: "90d", label: "۹۰ روز" },
  ] as const;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">داشبورد ادمین</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="کل کاربران"
          value={stats.userCount}
          icon={Users}
          color="bg-blue-500"
        />
        <StatCard
          title="فروشندگان فعال"
          value={stats.vendorCount}
          icon={Store}
          color="bg-purple-500"
        />
        <StatCard
          title="فروش کل (تومان)"
          value={stats.totalRevenue.toLocaleString("fa-IR")}
          icon={ShoppingCart}
          color="bg-orange-500"
        />
        <StatCard
          title="درآمد شما (کمیسیون)"
          value={Math.round(stats.adminCommission).toLocaleString("fa-IR")}
          icon={DollarSign}
          color="bg-green-500"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">نمودار درآمد شما (کمیسیون)</h2>
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
              {timeRanges.map((r) => (
                <Link
                  key={r.key}
                  href={`/admin?range=${r.key}`}
                  className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                    range === r.key
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "bg-transparent text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {r.label}
                </Link>
              ))}
            </div>
          </div>
          <AdminSalesChart data={stats.dailyCommissionData} />
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">
            تفکیک فروش بر اساس دسته‌بندی
          </h2>
          <CategorySalesPieChart data={stats.categorySalesData} />
        </div>
      </div>
    </div>
  );
}