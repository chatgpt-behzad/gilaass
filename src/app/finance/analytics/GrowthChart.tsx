"use client";

import {
  ResponsiveContainer,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Line,
  CartesianGrid,
} from "recharts";

interface ChartData {
  date: string;
  users: number;
  vendors: number;
}

export default function GrowthChart({ data }: { data: ChartData[] }) {
  return (
    <div style={{ width: "100%", height: 400 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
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
            allowDecimals={false} // جلوگیری از نمایش اعداد اعشاری
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #ccc",
              borderRadius: "8px",
              direction: "rtl",
            }}
          />
          <Legend wrapperStyle={{ direction: "rtl" }} />
          <Line
            type="monotone"
            dataKey="users"
            stroke="#3b82f6" // رنگ آبی برای کاربران
            strokeWidth={2}
            name="کاربران جدید"
          />
          <Line
            type="monotone"
            dataKey="vendors"
            stroke="#8b5cf6" // رنگ بنفش برای فروشندگان
            strokeWidth={2}
            name="فروشندگان جدید"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
