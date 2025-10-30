// مسیر: src/app/admin/products/page.tsx

import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { Package as PackageIcon } from "lucide-react";

// تابع واکشی لیست محصولات با نام فیلدهای کاملا صحیح
async function getProducts() {
  const products = await prisma.surpriseBag.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      name: true,
      imageUrls: true,
      price: true,
      // ===== شروع تغییر اصلی: استفاده از نام فیلد صحیح از schema =====
      availableUnits: true,
      // ===== پایان تغییر اصلی =====
      store: {
        select: {
          name: true,
          owner: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });
  return products;
}

// کامپوننت اصلی صفحه مدیریت محصولات
export default async function ProductManagementPage() {
  const products = await getProducts();

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">مدیریت محصولات</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  محصول
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  فروشگاه (مالک)
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  قیمت (تومان)
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تعداد موجود
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        {product.imageUrls && product.imageUrls.length > 0 ? (
                          <Image
                            className="h-10 w-10 rounded-md object-cover"
                            src={product.imageUrls[0]}
                            alt={product.name}
                            width={40}
                            height={40}
                            unoptimized
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center">
                            <PackageIcon className="h-6 w-6 text-gray-500" />
                          </div>
                        )}
                      </div>
                      <div className="mr-4">
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="text-sm text-gray-900">
                      {product.store.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      ({product.store.owner.name})
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {Number(product.price).toLocaleString("fa-IR")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-800">
                    {/* ===== شروع تغییر اصلی: استفاده از نام فیلد صحیح ===== */}
                    {Number(product.availableUnits ?? 0).toLocaleString(
                      "fa-IR"
                    )}
                    {/* ===== پایان تغییر اصلی ===== */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <button className="text-indigo-600 hover:text-indigo-900">
                      مشاهده
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}