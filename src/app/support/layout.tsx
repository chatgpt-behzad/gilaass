// مسیر: src/app/support/layout.tsx

import Link from "next/link";
import { LayoutDashboard, Ticket, MessageSquare, Shield } from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import type { Role } from "@prisma/client";
// ===== شروع تغییرات =====
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
// ===== پایان تغییرات =====

export default async function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.role as Role;

  // واکشی تعداد تیکت‌های باز از دیتابیس
  const openTicketsCount = await prisma.ticket.count({
    where: {
      status: "OPEN",
    },
  });

  const sidebarLinks = [
    { href: "/support", label: "داشبورد پشتیبانی", icon: LayoutDashboard },
    // اضافه کردن پراپرتی badge به لینک "همه تیکت‌ها"
    {
      href: "/support/tickets",
      label: "همه تیکت‌ها",
      icon: Ticket,
      badge: openTicketsCount,
    },
    { href: "/support/my-tickets", label: "تیکت‌های من", icon: MessageSquare },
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
          <h2 className="text-2xl font-bold text-gray-800">پنل پشتیبانی</h2>
        </div>
        <nav className="p-4">
          <ul>
            {sidebarLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  // ===== شروع تغییرات اصلی در JSX =====
                  // اضافه کردن justify-between برای قرارگیری Badge در سمت چپ
                  className="flex items-center justify-between p-3 my-1 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <div className="flex items-center">
                    <link.icon className="w-5 h-5 ml-3" />
                    <span>{link.label}</span>
                  </div>
                  {/* نمایش Badge فقط اگر تعداد بیشتر از صفر باشد */}
                  {link.badge && link.badge > 0 ? (
                    <Badge variant="destructive">{link.badge}</Badge>
                  ) : null}
                  {/* ===== پایان تغییرات اصلی در JSX ===== */}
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
