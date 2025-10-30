"use client";

import { Loader2, TrendingUp, Award } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  Line,
  CartesianGrid,
  // TooltipProps, // Unused import
} from "recharts";
import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';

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

const PopularProductsCard = ({
  products,
}: {
  products: ProductPopularity[];
}) => (
  <div className="bg-background/80 backdrop-blur-lg border border-border p-6 rounded-2xl shadow-xl h-full">
    <h3 className="font-bold text-lg mb-4 flex items-center text-foreground">
      <Award className="ml-2 text-purple-400" />
      محبوب‌ترین محصولات
    </h3>
    {products.length > 0 ? (
      <ul className="space-y-3">
        {products.map((product, index) => (
          <li
            key={index}
            className="flex justify-between items-center text-sm p-2 rounded-md hover:bg-white/10"
          >
            <span className="text-muted-foreground font-medium">
              {product.name}
            </span>
            <span className="text-foreground font-bold bg-white/5 px-2 py-1 rounded">
              {product.count.toLocaleString("fa-IR")} فروش
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-center text-muted-foreground py-4">
        محصول پرفروشی یافت نشد.
      </p>
    )}
  </div>
);

type TimeRange = "7d" | "30d" | "this_month";

export default function VendorAnalyticsSection({
  stats,
  timeRange,
  setTimeRange,
  isChartLoading,
}: {
  stats: VendorStats | null;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  isChartLoading: boolean;
}) {
  if (!stats) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
             <div className="lg:col-span-1">
                 <PopularProductsCard products={[]} />
             </div>
             <div className="lg:col-span-2 bg-background/80 backdrop-blur-lg border border-border p-6 rounded-2xl shadow-xl flex items-center justify-center" style={{ height: 300 + 48 + 24}}> {/* height of chart + header + padding */}
                 <Loader2 className="animate-spin text-indigo-400" size={40} />
             </div>
        </div>
    );
  }

  const customTooltipFormatter = (value: ValueType, name: NameType): [string, string] => {
    if (name === 'total' && typeof value === 'number') {
      return [`${value.toLocaleString("fa-IR")} تومان`, "فروش"];
    }
    return [String(value), String(name)];
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
      <div className="lg:col-span-1">
        <PopularProductsCard products={stats.popularProducts} />
      </div>
      <div className="lg:col-span-2 bg-background/80 backdrop-blur-lg border border-border p-6 rounded-2xl shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-foreground">
            <TrendingUp className="text-indigo-400" />
            روند فروش
          </h2>
          <div className="flex items-center gap-1 bg-black/20 p-1 rounded-lg">
            {(["7d", "30d", "this_month"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                  timeRange === range
                    ? "bg-white/90 shadow-sm text-gray-800"
                    : "bg-transparent text-gray-300 hover:bg-white/20"
                }`}
              >
                {range === "7d" && "۷ روز"}
                {range === "30d" && "۳۰ روز"}
                {range === "this_month" && "این ماه"}
              </button>
            ))}
          </div>
        </div>
        <div style={{ width: "100%", height: 300, position: "relative" }}>
          {isChartLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
              <Loader2 className="animate-spin text-indigo-400" size={40} />
            </div>
          )}
          <ResponsiveContainer>
            <LineChart data={stats.salesChartData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis
                dataKey="date"
                stroke="#888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) =>
                  value > 0
                    ? `${(value / 1000).toLocaleString("fa-IR")} k`
                    : "0"
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(30, 41, 59, 0.8)",
                  borderColor: "rgba(255, 255, 255, 0.2)",
                  borderRadius: "8px",
                  direction: "rtl",
                }}
                labelStyle={{ color: "#e2e8f0" }}
                itemStyle={{ color: "#cbd5e1" }}
                formatter={customTooltipFormatter}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#818cf8"
                strokeWidth={2}
                dot={{ r: 4, fill: "#818cf8", stroke: "#1e293b" }}
                activeDot={{ r: 8, fill: "#818cf8" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
