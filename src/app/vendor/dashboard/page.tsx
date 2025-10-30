import { Suspense } from "react";
import VendorDashboardClient from "./VendorDashboardClient"; // ایمپورت کامپوننت جدید

export default function VendorDashboardPage() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="flex justify-center items-center min-h-screen"
        >
          در حال بارگذاری داشبورد فروشنده...
        </div>
      }
    >
      <VendorDashboardClient />
    </Suspense>
  );
}
