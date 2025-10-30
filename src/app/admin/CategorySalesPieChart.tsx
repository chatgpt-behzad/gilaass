// مسیر: src/app/admin/CategorySalesPieChart.tsx

"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

interface ChartData {
  name: string;
  value: number;
}

const COLORS = ["#ea580c", "#8884d8", "#82ca9d", "#ffc658", "#ff8042"];

export default function CategorySalesPieChart({ data }: { data: ChartData[] }) {
  return (
    <div style={{ width: "100%", height: 350 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={120}
            fill="#8884d8"
            labelLine={false}
            // ===== شروع تغییر اصلی =====
            // قبل از استفاده از percent، وجود آن را بررسی می‌کنیم
            label={
              ({ name, percent }) =>
                percent // اگر percent وجود داشت (undefined یا null نبود)
                  ? `${name} ${(percent * 100).toFixed(0)}%` // فرمت را اعمال کن
                  : "" // در غیر این صورت، یک رشته خالی نمایش بده
            }
            // ===== پایان تغییر اصلی =====
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [
              `${value.toLocaleString("fa-IR")} عدد`,
              "تعداد فروش",
            ]}
          />
          <Legend wrapperStyle={{ direction: "rtl" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
