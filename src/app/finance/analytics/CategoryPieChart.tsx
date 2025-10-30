// مسیر: src/app/finance/analytics/CategoryPieChart.tsx

"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { useMemo } from "react";

type ChartData = {
  name: string;
  value: number;
}[];

interface CategoryPieChartProps {
  data: ChartData;
}

const generateColors = (count: number): string[] => {
  if (count === 0) return [];
  const colors: string[] = [];
  const beautifulColors = [
    "#3b82f6",
    "#8b5cf6",
    "#10b981",
    "#f97316",
    "#ef4444",
    "#ec4899",
    "#6366f1",
    "#f59e0b",
    "#14b8a6",
    "#d946ef",
  ];
  for (let i = 0; i < count; i++) {
    colors.push(beautifulColors[i % beautifulColors.length]);
  }
  return colors;
};

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  const COLORS = useMemo(() => generateColors(data.length), [data.length]);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">
          داده‌ای برای نمایش درآمد دسته‌بندی‌ها وجود ندارد.
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          // ===== شروع تغییر اصلی =====
          // قبل از استفاده از percent، وجود آن را بررسی می‌کنیم
          label={
            ({ name, percent }) =>
              percent // اگر percent وجود داشت
                ? `${name} ${(percent * 100).toFixed(0)}%` // فرمت را اعمال کن
                : "" // در غیر این صورت، چیزی نمایش نده
          }
          // ===== پایان تغییر اصلی =====
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => [
            `${value.toLocaleString("fa-IR")} تومان`,
            "درآمد",
          ]}
        />
        <Legend wrapperStyle={{ direction: "rtl", paddingTop: "20px" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
