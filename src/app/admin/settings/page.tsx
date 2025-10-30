// مسیر: src/app/admin/settings/page.tsx
// این فایل یک Server Component است و async می‌ماند.

import { prisma } from "@/lib/prisma";
import CategoryManagerClient from "./CategoryManagerClient"; // ۱. کامپوننت کلاینت جدید را ایمپورت می‌کنیم

// تابع برای واکشی داده‌ها در سرور
async function getCategories() {
  return await prisma.category.findMany({
    orderBy: { name: "asc" },
  });
}

// کامپوننت اصلی صفحه
export default async function SettingsPage() {
  // داده‌ها در سرور واکشی می‌شوند
  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">تنظیمات</h1>
      {/* داده‌ها به عنوان props به کامپوننت کلاینت پاس داده می‌شوند */}
      <CategoryManagerClient categories={categories} />
    </div>
  );
}
