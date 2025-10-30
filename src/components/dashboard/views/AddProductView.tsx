// src/components/dashboard/views/AddProductView.tsx

"use client";

// فرمی که از قبل در پروژه شما وجود داشت را وارد می‌کنیم
import AddProductForm from "@/app/vendor/dashboard/AddProductForm";

export default function AddProductView() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        افزودن بسته شگفت‌انگیز جدید
      </h1>
      <div className="bg-white p-6 md:p-8 rounded-lg shadow-md max-w-4xl mx-auto">
        <AddProductForm />
      </div>
    </div>
  );
}
