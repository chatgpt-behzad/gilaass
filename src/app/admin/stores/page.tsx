// مسیر: src/app/admin/stores/page.tsx

import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { Store as StoreIcon } from "lucide-react";

// تابع واکشی لیست فروشگاه‌ها از دیتابیس
async function getStores() {
  const stores = await prisma.store.findMany({
    orderBy: {
      createdAt: "desc",
    },
    // به جای include از select استفاده می‌کنیم تا دقیقاً فیلدهای مورد نیاز را بگیریم
    select: {
      id: true,
      name: true,
      imageUrl: true, // ۱. فیلد imageUrl را اینجا اضافه می‌کنیم
      city: true,
      createdAt: true,
      owner: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });
  return stores;
}

// کامپوننت اصلی صفحه مدیریت فروشگاه‌ها
export default async function StoreManagementPage() {
  const stores = await getStores();

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        مدیریت فروشگاه‌ها
      </h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  فروشگاه
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  مالک
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  شهر
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ ثبت
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stores.map((store) => (
                <tr key={store.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        {/* ۲. حالا کد JSX به درستی به imageUrl دسترسی دارد */}
                        {store.imageUrl ? (
                          <Image
                            className="h-10 w-10 rounded-md object-cover"
                            src={store.imageUrl}
                            alt={store.name}
                            width={40}
                            height={40}
                            unoptimized
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center">
                            <StoreIcon className="h-6 w-6 text-gray-500" />
                          </div>
                        )}
                      </div>
                      <div className="mr-4">
                        <div className="text-sm font-medium text-gray-900">
                          {store.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="text-sm text-gray-900">
                      {store.owner.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {store.owner.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {store.city}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(store.createdAt).toLocaleDateString("fa-IR")}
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
