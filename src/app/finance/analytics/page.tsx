// مسیر: src/app/finance/analytics/page.tsx

import { prisma } from "@/lib/prisma";
import {
  DollarSign,
  Landmark,
  FileText,
  Percent,
  CheckCircle,
} from "lucide-react";
import ProfitabilityChart from "./ProfitabilityChart";
import CategoryPieChart from "./CategoryPieChart";
import { Decimal } from "@prisma/client/runtime/library";
// ۱. ایمپورت date-fns-jalali را حذف کرده و jalali-moment را جایگزین می‌کنیم
import moment from "jalali-moment";

const StatCard = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
}) => (
  <div className="bg-white p-6 rounded-lg shadow-md">
    <div className="flex justify-between items-center">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className="bg-blue-100 p-3 rounded-full">
        <Icon className="text-blue-600" size={24} />
      </div>
    </div>
  </div>
);

async function getAnalyticsData() {
  const [paidOrders, totalPayoutsResult] = await Promise.all([
    prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      include: {
        surpriseBag: {
          include: { store: { include: { category: true } } },
        },
      },
    }),
    prisma.payout.aggregate({
      _sum: {
        amount: true,
      },
    }),
  ]);

  const totalAmountPaidToVendors =
    totalPayoutsResult._sum.amount ?? new Decimal(0);

  if (paidOrders.length === 0) {
    return {
      totalRevenue: 0,
      totalDebtToVendors: 0,
      totalAmountPaidToVendors: 0,
      totalVatAmount: 0,
      totalPlatformCommission: 0,
      categoryCommissionData: [],
      profitabilityChartData: [],
    };
  }

  let totalRevenue = new Decimal(0);
  let totalVatAmount = new Decimal(0);
  let totalPlatformCommission = new Decimal(0);
  let totalDebtToVendors = new Decimal(0);
  const commissionByCategory: Record<string, Decimal> = {};
  const profitabilityByMonth: Record<
    string,
    { netRevenue: Decimal; vendorPayout: Decimal }
  > = {};

  for (const order of paidOrders) {
    if (!order.surpriseBag?.store?.category) continue;

    const orderTotal = new Decimal(order.totalAmountPaid || 0);
    const orderVat = new Decimal(order.vatAmount || 0);
    const orderBasePrice = new Decimal(order.basePrice || 0);
    const feePercentage =
      order.surpriseBag.store.category.platformFeePercentage ?? new Decimal(0);
    const commission = orderBasePrice.mul(feePercentage).div(100);

    totalRevenue = totalRevenue.add(orderTotal);
    totalVatAmount = totalVatAmount.add(orderVat);
    totalPlatformCommission = totalPlatformCommission.add(commission);

    if (order.isSettled === false) {
      const vendorShare = orderBasePrice.sub(commission);
      totalDebtToVendors = totalDebtToVendors.add(vendorShare);
    }

    const categoryName = order.surpriseBag.store.category.name;
    const currentCategoryCommission =
      commissionByCategory[categoryName] || new Decimal(0);
    commissionByCategory[categoryName] =
      currentCategoryCommission.add(commission);

    // ۲. از jalali-moment برای فرمت کردن تاریخ استفاده می‌کنیم
    const month = moment(order.createdAt).locale("fa").format("YYYY/MM");
    const vendorPayout = orderBasePrice.sub(commission);
    if (!profitabilityByMonth[month]) {
      profitabilityByMonth[month] = {
        netRevenue: new Decimal(0),
        vendorPayout: new Decimal(0),
      };
    }
    profitabilityByMonth[month].netRevenue =
      profitabilityByMonth[month].netRevenue.add(commission);
    profitabilityByMonth[month].vendorPayout =
      profitabilityByMonth[month].vendorPayout.add(vendorPayout);
  }

  const categoryCommissionData = Object.entries(commissionByCategory)
    .map(([name, value]) => ({ name, value: value.toNumber() }))
    .sort((a, b) => b.value - a.value);

  const profitabilityChartData = Object.keys(profitabilityByMonth)
    .map((name) => ({
      name,
      netRevenue: Math.round(profitabilityByMonth[name].netRevenue.toNumber()),
      vendorPayout: Math.round(
        profitabilityByMonth[name].vendorPayout.toNumber()
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    totalRevenue: totalRevenue.toNumber(),
    totalDebtToVendors: totalDebtToVendors.toNumber(),
    totalAmountPaidToVendors: totalAmountPaidToVendors.toNumber(),
    totalVatAmount: totalVatAmount.toNumber(),
    totalPlatformCommission: totalPlatformCommission.toNumber(),
    categoryCommissionData,
    profitabilityChartData,
  };
}

export default async function AnalyticsPage() {
  const {
    totalRevenue,
    totalDebtToVendors,
    totalAmountPaidToVendors,
    totalVatAmount,
    totalPlatformCommission,
    categoryCommissionData,
    profitabilityChartData,
  } = await getAnalyticsData();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">تحلیل و رشد</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          title="درآمد کل (GMV)"
          value={`${Math.round(totalRevenue).toLocaleString("fa-IR")} ت`}
          icon={DollarSign}
        />
        <StatCard
          title="کل بدهی به فروشندگان"
          value={`${Math.round(totalDebtToVendors).toLocaleString("fa-IR")} ت`}
          icon={Landmark}
        />
        <StatCard
          title="کل پرداختی به فروشندگان"
          value={`${Math.round(totalAmountPaidToVendors).toLocaleString(
            "fa-IR"
          )} ت`}
          icon={CheckCircle}
        />
        <StatCard
          title="مجموع مالیات "
          value={`${Math.round(totalVatAmount).toLocaleString("fa-IR")} ت`}
          icon={FileText}
        />
        <StatCard
          title="درآمد پلتفرم (کارمزد)"
          value={`${Math.round(totalPlatformCommission).toLocaleString(
            "fa-IR"
          )} ت`}
          icon={Percent}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">
            تفکیک درآمد خالص (کارمزد) بر اساس دسته‌بندی
          </h2>
          <CategoryPieChart data={categoryCommissionData} />
        </div>
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            تحلیل سودآوری ماهانه
          </h2>
          <ProfitabilityChart data={profitabilityChartData} />
        </div>
      </div>
    </div>
  );
}
