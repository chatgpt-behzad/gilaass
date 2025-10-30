// مسیر: src/components/dashboard/Sidebar.tsx

"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Box,
  User,
  LogOut,
  History,
  Heart,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useCallback } from "react";
import type { ViewType } from "@/app/dashboard/DashboardClient";
import type { Role } from "@prisma/client";

interface SidebarProps {
  activeView: ViewType | null;
  setActiveView: (view: ViewType) => void;
}

interface SidebarItemProps {
  // ===== شروع تغییر اصلی =====
  // تایپ را به React.ReactNode تغییر می‌دهیم
  icon: React.ReactNode;
  // ===== پایان تغییر اصلی =====
  text: string;
  active: boolean;
  href: string;
  onClick?: () => void;
  badge?: number;
}

// ... (کامپوننت SidebarItem بدون تغییر)
const SidebarItem = ({
  icon,
  text,
  active,
  onClick,
  href,
  badge,
}: SidebarItemProps) => {
  const content = (
    <>
      {icon}
      <span className="hidden md:inline-block md:mr-3">{text}</span>
      {badge != null && badge > 0 ? (
        <Badge
          variant="destructive"
          className="absolute top-1 right-1 pointer-events-none px-1.5 min-w-5 h-5 flex items-center justify-center md:static md:mr-auto"
        >
          {badge}
        </Badge>
      ) : null}
    </>
  );

  const className = cn(
    "flex items-center w-full p-3 transition-colors duration-200 rounded-lg",
    "justify-center md:justify-start",
    active
      ? "bg-primary/10 text-primary font-semibold"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  );

  if (onClick && href === "#") {
    return (
      <button onClick={onClick} className={className} title={text}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href} className={className} title={text} onClick={onClick}>
      {content}
    </Link>
  );
};

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const userRole = session?.user?.role as Role | undefined;

  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    if (session?.user) {
      try {
        const res = await fetch("/api/tickets/unread-count");
        if (res.ok) {
          const data: { count: number } = await res.json();
          setUnreadCount(data.count);
        }
      } catch (error) {
        console.error("Could not fetch unread ticket count:", error);
      }
    }
  }, [session]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: "/" });
    toast.success("شما با موفقیت خارج شدید.");
  };

  const allMenuItems: Array<{
    text: string;
    viewKey: ViewType;
    // ===== شروع تغییر اصلی =====
    icon: React.ReactNode; // تایپ اینجا هم اصلاح شد
    // ===== پایان تغییر اصلی =====
    roles: Role[];
    badge?: number;
    isNavLink: boolean;
    href?: string;
  }> = [
    {
      text: "تاریخچه سفارش‌ها",
      viewKey: "my-orders",
      icon: <History size={20} />,
      roles: ["USER", "VENDOR"],
      isNavLink: true,
      href: "/dashboard?view=my-orders",
    },
    {
      text: "علاقه‌مندی‌ها",
      viewKey: "my-favorites",
      icon: <Heart size={20} />,
      roles: ["USER", "VENDOR"],
      isNavLink: true,
      href: "/dashboard?view=my-favorites",
    },
    {
      text: "پروفایل من",
      viewKey: "my-profile",
      icon: <User size={20} />,
      roles: ["USER", "VENDOR"],
      isNavLink: true,
      href: "/dashboard?view=my-profile",
    },
    {
      text: "پشتیبانی و تیکت‌ها",
      viewKey: "support-tickets",
      icon: <MessageCircle size={20} />,
      roles: ["USER", "VENDOR"],
      badge: unreadCount,
      isNavLink: true,
      href: "/dashboard?view=support-tickets",
    },
    {
      text: "داشبورد فروشگاه",
      viewKey: "vendor-dashboard",
      icon: <LayoutDashboard size={20} />,
      roles: ["VENDOR"],
      isNavLink: true,
      href: "/dashboard?view=vendor-dashboard",
    },
    {
      text: "مدیریت محصولات",
      viewKey: "manage-products",
      icon: <Box size={20} />,
      roles: ["VENDOR"],
      isNavLink: true,
      href: "/dashboard?view=manage-products",
    },
  ];

  const visibleItems = allMenuItems.filter(
    (item) => userRole && item.roles.includes(userRole)
  );

  return (
    <aside
      className="w-20 md:w-64 p-2 md:p-4 flex flex-col h-screen sticky top-0 
                 bg-background/80 backdrop-blur-lg border-l md:border
                 shadow-xl md:h-[calc(100vh-2rem)] md:m-4 md:rounded-2xl transition-all duration-300"
    >
      <div className="flex-grow">
        <div className="hidden md:block p-4 mb-4 text-center">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
            گیلاس
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {session?.user?.name}
          </p>
        </div>

        <nav className="space-y-2">
          {visibleItems.map((item) => (
            <SidebarItem
              key={item.viewKey}
              icon={item.icon}
              text={item.text}
              active={activeView === item.viewKey && item.isNavLink}
              href={item.href || "#"}
              onClick={
                item.isNavLink ? () => setActiveView(item.viewKey) : undefined
              }
              badge={item.badge}
            />
          ))}
          {userRole === "VENDOR" && (
            <div className="pt-4 mt-4 border-t">
              <SidebarItem
                icon={<CreditCard size={20} />}
                text="اطلاعات بانکی"
                href="/vendor/profile"
                active={pathname === "/vendor/profile"}
              />
            </div>
          )}
        </nav>
      </div>

      <div className="pt-4 mt-4 border-t">
        <SidebarItem
          icon={<LogOut size={20} />}
          text="خروج از حساب"
          active={false}
          href="#"
          onClick={handleLogout}
        />
      </div>
    </aside>
  );
}
