import Link from "next/link";
import {
  LayoutDashboard,
  LineChart,
  FileText,
  Shield,
  Settings,
  ShieldCheck, // ۱. آیکون جدید برای تایید اطلاعات
} from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma"; // ۲. ایمپورت کردن Prisma
import { Badge } from "@/components/ui/badge"; // ایمپورت کامپوننت Badge

export default async function FinanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role as Role;

  // ۳. واکشی تعداد درخواست‌های در انتظار تایید
  const pendingVerificationCount = await prisma.store.count({
    where: {
      bankInfoVerified: false,
      nationalId: { not: null }, // فقط فروشگاه‌هایی که اطلاعات ارسال کرده‌اند
    },
  });

  const sidebarLinks = [
    { href: "/finance", label: "داشبورد مالی", icon: LayoutDashboard },
    { href: "/finance/analytics", label: "تحلیل و رشد", icon: LineChart },
    // ۴. اضافه کردن لینک جدید برای تایید اطلاعات
    {
      href: "/finance/bank-verifications",
      label: "تایید اطلاعات بانکی",
      icon: ShieldCheck,
      badge: pendingVerificationCount, // ۵. پاس دادن تعداد به عنوان نشان
    },
    { href: "/finance/payouts", label: "تسویه حساب‌ها", icon: FileText },
    { href: "/finance/settings", label: "تنظیمات", icon: Settings },
  ];

  if (userRole === "ADMIN") {
    sidebarLinks.push({
      href: "/admin",
      label: "بازگشت به پنل ادمین",
      icon: Shield,
    });
  }

  return (
    <div className="flex min-h-screen bg-gray-100" dir="rtl">
      <aside className="w-64 bg-white shadow-md flex-shrink-0">
        <div className="p-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">پنل مالی</h2>
        </div>
        <nav className="p-4">
          <ul>
            {sidebarLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center justify-between p-3 my-1 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <div className="flex items-center">
                    <link.icon className="w-5 h-5 ml-3" />
                    <span>{link.label}</span>
                  </div>
                  {/* ۶. نمایش نشان در صورتی که تعداد بیشتر از صفر باشد */}
                  {link.badge && link.badge > 0 ? (
                    <Badge variant="destructive">{link.badge}</Badge>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
