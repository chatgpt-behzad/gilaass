"use client";

import {
  DollarSign,
  Package,
  Wallet,
  Percent,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

// Define the structure of the stats object
interface VendorStats {
  totalSales: number;
  totalProductsSold: number;
  pendingPayout: number;
  totalCommissionPaid: number;
  totalSettledAmount: number;
  // conversionRate: string; // If this has a more complex structure, define it
  // popularProducts: Array<{ name: string; count: number }>; // Assuming structure
  // salesChartData: Array<{ date: string; total: number }>; // Assuming structure
}


const StatCard = ({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number; // Value can be string (e.g., "X تومان") or number
  color: string;
}) => (
  <div className="bg-background/80 backdrop-blur-lg border border-border p-6 rounded-2xl shadow-xl flex items-center">
    <div className={`p-3 rounded-full ${color}`}>{icon}</div>
    <div className="mr-4">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
    </div>
  </div>
);

export default function VendorStatCards({
  stats,
  orderCount,
}: {
  stats: VendorStats | null; // Allow stats to be null
  orderCount: number;
}) {
  if (!stats) { // Handle the case where stats might be null (e.g., during loading)
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8">
            {/* Placeholder or loading state for cards */}
            {[...Array(6)].map((_, i) => (
                 <div key={i} className="bg-background/80 backdrop-blur-lg border border-border p-6 rounded-2xl shadow-xl h-[100px] animate-pulse">
                    <div className="h-6 bg-gray-700/30 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-600/30 rounded w-1/2"></div>
                 </div>
            ))}
        </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={<DollarSign className="text-gray-500" />}
          title="فروش کل (بازه انتخابی)"
          value={`${stats.totalSales.toLocaleString("fa-IR") || 0} تومان`}
          color="bg-gray-500/10"
        />
        <StatCard
          icon={<CheckCircle2 className="text-green-500" />}
          title="سود کل (تسویه شده)"
          value={`${
            stats.totalSettledAmount.toLocaleString("fa-IR") || 0
          } تومان`}
          color="bg-green-500/10"
        />
        <StatCard
          icon={<Wallet className="text-orange-500" />}
          title="مبلغ در انتظار تسویه"
          value={`${stats.pendingPayout.toLocaleString("fa-IR") || 0} تومان`}
          color="bg-orange-500/10"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={<Percent className="text-red-500" />}
          title="کارمزد پرداخت شده (بازه)"
          value={`${
            stats.totalCommissionPaid.toLocaleString("fa-IR") || 0
          } تومان`}
          color="bg-red-500/10"
        />
        <StatCard
          icon={<Package className="text-blue-500" />}
          title="محصولات فروخته شده (بازه)"
          value={stats.totalProductsSold.toLocaleString("fa-IR") || 0}
          color="bg-blue-500/10"
        />
        <StatCard
          icon={<ClipboardList className="text-yellow-500" />}
          title="آماده تحویل"
          value={orderCount.toLocaleString("fa-IR")} // Ensure orderCount is also localized
          color="bg-yellow-500/10"
        />
      </div>
    </>
  );
}
