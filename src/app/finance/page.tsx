// مسیر: src/app/finance/page.tsx

import { prisma } from "@/lib/prisma";
import { DollarSign } from "lucide-react";
import { Decimal } from "@prisma/client/runtime/library";

// کامپوننت محلی برای کارت‌های آمار در این صفحه (بدون تغییر)
const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <div className="flex justify-between items-start">
      <div>
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
        <p className="text-xs text-gray-400 mt-1">{description}</p>
      </div>
      <div className="bg-green-100 p-3 rounded-full">
        <Icon className="text-green-600" size={24} />
      </div>
    </div>
  </div>
);

// تابع برای واکشی داده‌های مالی
async function getFinancialKpis() {
  // --- شروع تغییر ۱ ---
  const paidOrders = await prisma.order.findMany({
    where: { paymentStatus: "PAID" },
    // فیلد صحیح totalAmountPaid را انتخاب می‌کنیم
    select: { totalAmountPaid: true },
  });
  // --- پایان تغییر ۱ ---

  if (paidOrders.length === 0) {
    return { averageOrderValue: 0 };
  }

  // --- شروع تغییر ۲ ---
  // محاسبه مجموع درآمد با استفاده از متد .add برای نوع Decimal
  const totalRevenue = paidOrders.reduce(
    (sum, order) => sum.add(order.totalAmountPaid || 0),
    new Decimal(0)
  );
  // --- پایان تغییر ۲ ---

  const orderCount = paidOrders.length;
  // برای جلوگیری از تقسیم بر صفر
  const averageOrderValue =
    orderCount > 0 ? Number(totalRevenue) / orderCount : 0;

  return { averageOrderValue };
}

// کامپوننت اصلی صفحه (بدون تغییر)
export default async function FinanceDashboardPage() {
  const kpis = await getFinancialKpis();

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">داشبورد مالی</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="متوسط مبلغ هر سفارش"
          value={`${Math.round(kpis.averageOrderValue).toLocaleString(
            "fa-IR"
          )} تومان`}
          description="میانگین مبلغی که هر مشتری در یک سفارش خرج می‌کند"
          icon={DollarSign}
        />
      </div>
    </div>
  );
}
