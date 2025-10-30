// src/components/dashboard/views/VendorProfileView.tsx

"use client";

import { useState, useEffect, FormEvent } from "react";
import ImageUpload from "@/components/ImageUpload";
import { CldImage } from "next-cloudinary"; // 1. ایمپورت CldImage
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

interface StoreData {
  name: string;
  address: string;
  imageUrl: string | null;
}

export default function VendorProfileView() {
  const [storeData, setStoreData] = useState<StoreData>({
    name: "",
    address: "",
    imageUrl: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchStoreData() {
      try {
        const response = await fetch("/api/stores/my-store");
        if (response.ok) {
          const data = await response.json();
          setStoreData({
            name: data.name || "",
            address: data.address || "",
            imageUrl: data.imageUrl || null,
          });
        }
      } catch (error) {
        toast.error("خطا در دریافت اطلاعات فروشگاه");
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchStoreData();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setStoreData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/stores/my-store", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storeData),
      });

      if (response.ok) {
        toast.success("اطلاعات فروشگاه با موفقیت به‌روز شد!");
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "خطا در ذخیره اطلاعات");
      }
    } catch (error) {
      toast.error("یک خطای پیش‌بینی نشده رخ داد.");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>در حال بارگذاری اطلاعات فروشگاه...</p>;
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">مدیریت فروشگاه</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* فیلدهای نام و آدرس بدون تغییر */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            نام فروشگاه
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={storeData.name}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            آدرس
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={storeData.address}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* --- بخش اصلاح شده برای نمایش و آپلود تصویر --- */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            تصویر فروشگاه
          </label>
          <div className="flex items-center gap-x-4">
            <CldImage
              src={storeData.imageUrl || "samples/food/placeholder"}
              alt="پیش‌نمایش تصویر فروشگاه"
              width={128}
              height={128}
              crop="fill"
              className="rounded-lg object-cover border-2 border-gray-200"
            />
            <ImageUpload
              onUpload={(url) =>
                setStoreData((prev) => ({ ...prev, imageUrl: url }))
              }
            >
              <div className="flex flex-col items-center justify-center h-full">
                <span>تغییر/آپلود عکس</span>
              </div>
            </ImageUpload>
          </div>
        </div>
        {/* --- پایان بخش اصلاح شده --- */}

        <div className="pt-4">
          <button
            type="submit"
            disabled={saving}
            className="w-full flex justify-center items-center bg-green-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 transition-colors"
          >
            {saving ? <Loader2 className="animate-spin" /> : "ذخیره تغییرات"}
          </button>
        </div>
      </form>
    </div>
  );
}
