"use client";

import { useState, useEffect } from "react";

// تعریف یک نوع (type) برای داده‌های محصول برای استفاده در تایپ‌اسکریپت
interface SurpriseBag {
  id: string;
  name: string;
  availableUnits: number; // Changed from quantity to availableUnits to match backend
  price: number;
  originalPrice: number;
  // Add other fields like description, imageUrls, pickupStartTime, pickupEndTime if needed for this component
}

// Type guard to check if the error is an instance of Error
function isError(error: unknown): error is Error {
  return error instanceof Error;
}


export default function ProductList() {
  const [products, setProducts] = useState<SurpriseBag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products");
        if (!response.ok) {
          throw new Error("خطا در دریافت محصولات");
        }
        const data: SurpriseBag[] = await response.json();
        setProducts(data);
      } catch (err: unknown) {
        if (isError(err)) {
            setError(err.message);
        } else {
            setError("یک خطای ناشناخته رخ داد.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading)
    return <p className="text-center mt-8">در حال بارگذاری لیست محصولات...</p>;
  if (error) return <p className="text-red-500 text-center mt-8">{error}</p>;

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4">لیست محصولات شما</h2>
      {products.length === 0 ? (
        <p className="text-center text-gray-500 p-8 bg-white rounded-lg shadow-md">
          شما هنوز هیچ محصولی اضافه نکرده‌اید.
        </p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                  نام بسته
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                  تعداد
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                  قیمت فروش
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                  قیمت اصلی
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">
                    {product.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {product.availableUnits} {/* Changed from quantity */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {Number(product.price).toLocaleString("fa-IR")} تومان
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {Number(product.originalPrice).toLocaleString("fa-IR")}{" "}
                    تومان
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-indigo-600 hover:text-indigo-900">
                      ویرایش
                    </button>
                    <button className="text-red-600 hover:text-red-900 mr-4">
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
