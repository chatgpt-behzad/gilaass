"use client";

import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
} from "recharts";

// تعریف نوع داده جدید برای نمودار
interface ChartData {
  date: string;
  commission: number;
}

export default function AdminSalesChart({ data }: { data: ChartData[] }) {
  return (
    <div style={{ width: "100%", height: 350 }}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis
            dataKey="date"
            stroke="#4b5563"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#4b5563"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            // فرمت‌دهی اعداد برای کمیسیون
            tickFormatter={(value) => `${value.toLocaleString("fa-IR")}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #ccc",
              borderRadius: "8px",
              direction: "rtl",
            }}
            // فرمت‌دهی محتوای پاپ‌آپ برای کمیسیون
            formatter={(value: number) => [
              `${Math.round(value).toLocaleString("fa-IR")} تومان`,
              "کمیسیون روز",
            ]}
          />
          {/* تغییر dataKey به commission */}
          <Bar dataKey="commission" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
