// مسیر: src/app/vendor/dashboard/AddProductForm.tsx

"use client";

import { useState, FormEvent } from "react";
import { CldImage } from "next-cloudinary";
import ImageUpload from "@/components/ImageUpload";
import toast from "react-hot-toast";

// ... (بخش تعریف تایپ‌ها و توابع کمکی بدون تغییر باقی می‌ماند) ...
interface ErrorWithMessage {
  message: string;
}

function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}

export default function AddProductForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [pickupStartTime, setPickupStartTime] = useState("");
  const [pickupEndTime, setPickupEndTime] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (url: string) => {
    setImageUrls((prev) => [...prev, url]);
  };

  const handleRemoveImage = (urlToRemove: string) => {
    setImageUrls((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (
      pickupStartTime &&
      pickupEndTime &&
      new Date(pickupEndTime) <= new Date(pickupStartTime)
    ) {
      toast.error("زمان پایان تحویل باید بعد از زمان شروع باشد.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          price,
          originalPrice,
          quantity,
          imageUrls,
          pickupStartTime,
          pickupEndTime,
        }),
      });

      // ... (بخش مدیریت پاسخ و خطاها بدون تغییر) ...
      interface SuccessResponseData {
        name: string;
      }
      interface ErrorResponseData {
        error: string;
      }

      if (!response.ok) {
        const responseData: ErrorResponseData | SuccessResponseData =
          await response.json();
        if ("error" in responseData) {
          throw new Error(
            responseData.error || "یک خطای ناشناخته در سرور رخ داد."
          );
        }
        throw new Error("یک خطای ناشناخته در سرور رخ داد.");
      }
      const responseData: SuccessResponseData = await response.json();
      toast.success(`محصول "${responseData.name}" با موفقیت اضافه شد!`);

      setName("");
      setDescription("");
      setPrice("");
      setOriginalPrice("");
      setQuantity("");
      setImageUrls([]);
      setPickupStartTime("");
      setPickupEndTime("");
    } catch (err: unknown) {
      if (isErrorWithMessage(err)) {
        toast.error(err.message);
      } else {
        toast.error("یک خطای ناشناخته رخ داد.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">افزودن پیشنهاد ویژه جدید</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block mb-2 text-sm font-bold text-gray-700">
            عکس‌های محصول
          </label>
          <div className="flex flex-wrap gap-4 mt-2">
            {imageUrls.map((url) => (
              <div key={url} className="relative w-32 h-32">
                {/* ===== شروع تغییرات اصلی در CldImage ===== */}
                <CldImage
                  src={url}
                  // متن alt پویا و مناسب برای سئو
                  alt={`پیش‌نمایش محصول: ${name || "محصول جدید"}`}
                  width="128" // عرض نمایش در این کامپوننت
                  height="128" // ارتفاع نمایش در این کامپوننت
                  crop="fill"
                  gravity="auto" // برش هوشمند تصویر برای نمایش بهترین بخش
                  // بهینه‌سازی خودکار کیفیت و فرمت
                  format="auto"
                  quality="auto"
                  className="rounded-md object-cover"
                />
                {/* ===== پایان تغییرات اصلی در CldImage ===== */}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(url)}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold border-2 border-white"
                >
                  ✕
                </button>
              </div>
            ))}
            <ImageUpload onUpload={handleImageUpload}>
              <span>+ افزودن</span>
            </ImageUpload>
          </div>
        </div>
        {/* ... بقیه فرم بدون تغییر ... */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 text-sm font-bold text-gray-700">
              نام بسته
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-bold text-gray-700">
              تعداد موجود
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-bold text-gray-700">
              قیمت اصلی (تومان)
            </label>
            <input
              type="number"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-bold text-gray-700">
              قیمت فروش (تومان)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-bold text-gray-700">
              زمان شروع تحویل
            </label>
            <input
              type="datetime-local"
              value={pickupStartTime}
              onChange={(e) => setPickupStartTime(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-bold text-gray-700">
              زمان پایان تحویل
            </label>
            <input
              type="datetime-local"
              value={pickupEndTime}
              onChange={(e) => setPickupEndTime(e.target.value)}
              required
              className="w-full px-3 py-2 border rounded"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block mb-2 text-sm font-bold text-gray-700">
            توضیحات (اختیاری)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          ></textarea>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full px-4 py-2 font-bold text-white bg-blue-500 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "در حال افزودن..." : "افزودن محصول"}
        </button>
      </form>
    </div>
  );
}
