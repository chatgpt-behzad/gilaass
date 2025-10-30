import { Suspense } from "react";
import DashboardClient from "./DashboardClient";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="flex justify-center items-center min-h-screen"
        >
          در حال بارگذاری داشبورد...
        </div>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
