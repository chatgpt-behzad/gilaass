import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Store,
  Settings,
  Package,
  LineChart, // آیکون جدید را ایمپورت کنید
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sidebarLinks = [
    { href: "/admin", label: "داشبورد", icon: LayoutDashboard },
    { href: "/admin/users", label: "کاربران", icon: Users },
    { href: "/admin/stores", label: "فروشگاه‌ها", icon: Store },
    { href: "/admin/products", label: "محصولات", icon: Package },
    // لینک جدید برای دسترسی به پنل مالی
    { href: "/finance", label: "پنل مالی", icon: LineChart },
    { href: "/admin/settings", label: "تنظیمات", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100" dir="rtl">
      <aside className="w-64 bg-white shadow-md flex-shrink-0">
        <div className="p-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">پنل ادمین</h2>
        </div>
        <nav className="p-4">
          <ul>
            {sidebarLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center p-3 my-1 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <link.icon className="w-5 h-5 ml-3" />
                  <span>{link.label}</span>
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
