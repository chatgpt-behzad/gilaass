// مسیر: src/app/finance/settings/page.tsx

// این فایل Server Component است و نباید "use client" داشته باشد

import { prisma } from "@/lib/prisma";
import FeeManagerClient from "./FeeManagerClient"; // ایمپورت کامپوننت کلاینت جدید

async function getCategories() {
  const categoriesFromDb = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });
  // سریالایز کردن داده‌ها قبل از ارسال به کلاینت
  return categoriesFromDb.map((category) => ({
    id: category.id,
    name: category.name,
    platformFeePercentage: category.platformFeePercentage?.toString() ?? "",
  }));
}

export default async function SettingsPage() {
  const categories = await getCategories();
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">تنظیمات کارمزدها</h1>
      {/* پاس دادن داده‌ها به کامپوننت کلاینت */}
      <FeeManagerClient categories={categories} />
    </div>
  );
}
