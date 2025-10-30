"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// تعریف نوع داده‌های ورودی برای نمودار
interface ChartData {
  name: string; // نام ماه
  vendorPayout: number; // پرداختی به فروشنده
  netRevenue: number; // سود خالص پلتفرم
}

export default function ProfitabilityChart({ data }: { data: ChartData[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">
          داده‌ای برای نمایش نمودار سودآوری وجود ندارد.
        </p>
      </div>
    );
  }

  // تابع برای فرمت کردن اعداد محور عمودی به صورت خوانا
  const formatYAxis = (tickItem: number) => {
    if (tickItem >= 1000000) {
      return `${(tickItem / 1000000).toFixed(1)} M`;
    }
    if (tickItem >= 1000) {
      return `${(tickItem / 1000).toFixed(0)} K`;
    }
    return tickItem.toString();
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis tickFormatter={formatYAxis} />
        <Tooltip
          formatter={(value: number) => [
            `${value.toLocaleString("fa-IR")} تومان`,
            "",
          ]}
          labelStyle={{ marginBottom: "8px" }}
          contentStyle={{ direction: "rtl", borderRadius: "8px" }}
        />
        <Legend wrapperStyle={{ direction: "rtl", paddingTop: "20px" }} />
        <Bar
          dataKey="vendorPayout"
          stackId="a"
          fill="#8884d8"
          name="سهم فروشنده"
        />
        <Bar
          dataKey="netRevenue"
          stackId="a"
          fill="#82ca9d"
          name="درآمد خالص پلتفرم"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
