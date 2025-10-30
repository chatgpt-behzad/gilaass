// مسیر: src/app/admin/users/page.tsx

import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";
import Image from "next/image";
// ۱. آیکون‌های جدید را ایمپورت کنید
import { User, Shield, Crown, Landmark, MessageSquare } from "lucide-react";

// ... (تابع getUsers بدون تغییر)
async function getUsers() {
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
    },
  });
  return users;
}

// کامپوننت RoleBadge (با استایل‌های جدید)
const RoleBadge = ({ role }: { role: Role }) => {
  // ۲. تعریف یک تایپ برای اطمینان از اینکه همه نقش‌ها پوشش داده شده‌اند
  const roleStyles: Record<
    Role,
    { label: string; icon: React.ElementType; className: string }
  > = {
    USER: {
      label: "کاربر",
      icon: User,
      className: "bg-blue-100 text-blue-800",
    },
    VENDOR: {
      label: "فروشنده",
      icon: Shield,
      className: "bg-purple-100 text-purple-800",
    },
    ADMIN: {
      label: "ادمین",
      icon: Crown,
      className: "bg-red-100 text-red-800",
    },
    // ۳. اضافه کردن استایل برای نقش‌های جدید
    FINANCE_ADMIN: {
      label: "ادمین مالی",
      icon: Landmark,
      className: "bg-green-100 text-green-800",
    },
    SUPPORT: {
      label: "پشتیبان",
      icon: MessageSquare,
      className: "bg-yellow-100 text-yellow-800",
    },
  };

  // حالا دیگر نیازی به مقدار پیش‌فرض نیست چون تمام نقش‌ها پوشش داده شده‌اند
  const style = roleStyles[role];

  // یک بررسی امنیتی برای حالتی که نقش ناشناخته باشد
  if (!style) {
    return <span className="text-xs">نقش نامشخص</span>;
  }

  return (
    <span
      className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full ${style.className}`}
    >
      <style.icon size={14} />
      {style.label}
    </span>
  );
};

// ... (بقیه کامپوننت صفحه بدون تغییر)
export default async function UserManagementPage() {
  const users = await getUsers();
  // ... (بقیه JSX بدون تغییر)
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">مدیریت کاربران</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کاربر
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ایمیل
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نقش
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ عضویت
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        {user.image ? (
                          <Image
                            className="h-10 w-10 rounded-full"
                            src={user.image}
                            alt={user.name || "avatar"}
                            width={40}
                            height={40}
                            unoptimized
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="h-6 w-6 text-gray-500" />
                          </div>
                        )}
                      </div>
                      <div className="mr-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <button className="text-indigo-600 hover:text-indigo-900">
                      ویرایش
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
