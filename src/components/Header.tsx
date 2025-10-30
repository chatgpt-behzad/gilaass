// مسیر: src/components/Header.tsx

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import toast from "react-hot-toast";
import { AlertModal } from "@/components/modals/alert-modal";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";
import { Loader2, LogOut, Bell, LayoutDashboard, Store } from "lucide-react";
import { Notification } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// تابع timeAgo و کامپوننت MobileNavItem بدون تغییر باقی می‌مانند
function timeAgo(dateString: string | Date): string {
  const date = new Date(dateString);
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return `${Math.floor(interval)} سال قبل`;
  interval = seconds / 2592000;
  if (interval > 1) return `${Math.floor(interval)} ماه قبل`;
  interval = seconds / 86400;
  if (interval > 1) return `${Math.floor(interval)} روز قبل`;
  interval = seconds / 3600;
  if (interval > 1) return `${Math.floor(interval)} ساعت قبل`;
  interval = seconds / 60;
  if (interval > 1) return `${Math.floor(interval)} دقیقه قبل`;
  return "همین الان";
}

const MobileNavItem = ({
  href,
  icon,
  label,
  isActive,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick?: (e: React.MouseEvent) => void;
}) => {
  const content = (
    <>
      {icon}
      <span className="text-xs">{label}</span>
    </>
  );

  const className = cn(
    "flex flex-col items-center justify-center gap-1 w-full transition-colors duration-200",
    isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
  );

  if (onClick) {
    return (
      <button onClick={onClick} className={className}>
        {content}
      </button>
    );
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
};

export default function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const fetchNotifications = useCallback(async () => {
    if (status !== "authenticated") return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data: Notification[] = await res.json();
        setNotifications(data);
      } else {
        console.error("Failed to fetch notifications, status:", res.status);
      }
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    } finally {
      setIsLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleBellClick = async () => {
    setIsOpen((prev) => !prev);
    if (!isOpen && unreadCount > 0) {
      try {
        await fetch("/api/notifications/mark-all-as-read", { method: "POST" });
        await fetchNotifications();
      } catch (error) {
        console.error("Failed to mark notifications as read", error);
      }
    }
  };

  // --- شروع بخش اصلاح شده نهایی ---
  const handleConfirmLogout = () => {
    // تابع دیگر نیازی به async/await ندارد
    setIsLoggingOut(true);
    toast.loading("در حال خروج...");

    // 1. درخواست خروج را بدون انتظار (fire-and-forget) ارسال می‌کنیم.
    signOut({
      redirect: false, // به NextAuth می‌گوییم خودش ریدایرکت نکند
    });

    // 2. با یک تاخیر کوتاه، به صورت دستی کاربر را با رفرش کامل به صفحه اصلی هدایت می‌کنیم.
    setTimeout(() => {
      toast.dismiss(); // بستن پیام "در حال خروج"
      toast.success("شما با موفقیت خارج شدید.");

      // استفاده از window.location.href یک رفرش کامل ایجاد می‌کند و
      // تمام stateهای کلاینت و session را پاک می‌کند.
      window.location.href = "/";
    }, 500); // نیم ثانیه تاخیر برای حس بهتر در تجربه کاربری
  };
  // --- پایان بخش اصلاح شده نهایی ---

  const hasDashboardAccess = status === "authenticated" && session?.user?.role;

  const notificationDropdownContent = (
    <>
      <div className="p-3 font-bold border-b">نوتیفیکیشن‌ها</div>
      {isLoading ? (
        <div className="p-4 text-center">
          <Loader2 className="animate-spin" />
        </div>
      ) : notifications.length > 0 ? (
        <ul className="max-h-96 overflow-y-auto">
          {notifications.map((notification) => (
            <li
              key={notification.id}
              className={`border-b border-border/50 p-3 hover:bg-accent transition-colors ${
                !notification.read ? "bg-primary/10" : ""
              }`}
            >
              <Link
                href={notification.link || "/dashboard"}
                onClick={() => setIsOpen(false)}
              >
                <p className="text-sm text-foreground">
                  {notification.message}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {timeAgo(notification.createdAt)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-4 text-center text-sm text-muted-foreground">
          نوتیفیکیشن جدیدی نداری.
        </p>
      )}
    </>
  );

  return (
    <>
      <AlertModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        loading={isLoggingOut}
        title="خروج از حساب کاربری"
        description="آیا برای خروج از حساب کاربری خود اطمینان دارید؟"
      />

      <header
        className={cn(
          "z-50 w-full bg-background/80 backdrop-blur-lg",
          "fixed bottom-0 border-t",
          "md:sticky md:top-0 md:border-b md:border-t-0"
        )}
      >
        <nav className="hidden container mx-auto px-4 sm:px-6 py-2 md:flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo-gilas.png"
              alt="لوگوی گیلاس"
              width={32}
              height={32}
              priority
            />
            <span className="text-xl font-bold text-foreground drop-shadow-md hover:text-primary transition-colors">
              گیلاس
            </span>
          </Link>
          <div className="flex items-center gap-4">
            {status === "authenticated" && session.user.role === "USER" && (
              <Button
                asChild
                className="bg-green-600 hover:bg-green-700 text-white animate-pulse"
              >
                <Link href="/become-a-vendor">
                  <Store size={18} className="ml-2" />
                  فروشنده شو!
                </Link>
              </Button>
            )}
            {status === "authenticated" && (
              <div className="relative">
                <button
                  onClick={handleBellClick}
                  className="relative p-2 rounded-full text-foreground/80 hover:bg-accent hover:text-foreground transition-colors"
                >
                  <Bell size={22} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-4 w-4 rounded-full bg-destructive text-white text-[10px] flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {isOpen && (
                  <div className="absolute left-0 top-full mt-2 w-80 bg-popover rounded-lg shadow-xl border overflow-hidden">
                    {notificationDropdownContent}
                  </div>
                )}
              </div>
            )}
            <div>
              {status === "loading" && (
                <Loader2 className="animate-spin text-foreground" />
              )}
              {status === "unauthenticated" && (
                <Button asChild>
                  <Link href="/auth">ورود / ثبت‌نام</Link>
                </Button>
              )}
              {status === "authenticated" && session?.user && (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" asChild>
                    <Link href="/dashboard">
                      {session.user.name || session.user.email}
                    </Link>
                  </Button>
                  <Button
                    onClick={() => setIsLogoutModalOpen(true)}
                    variant="ghost"
                    size="icon"
                    title="خروج از حساب"
                  >
                    <LogOut size={18} />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </nav>

        <nav className="md:hidden w-full h-16 flex items-center justify-around px-2">
          <MobileNavItem
            href="/"
            icon={
              <Image
                src="/logo-gilas.png"
                alt="لوگوی گیلاس"
                width={24}
                height={24}
              />
            }
            label="گیلاس"
            isActive={pathname === "/"}
          />
          {status === "authenticated" && session.user.role === "USER" && (
            <Link
              href="/become-a-vendor"
              className="flex flex-col items-center justify-center gap-1 w-full text-green-500 font-bold"
            >
              <div className="relative">
                <Store size={24} />
                <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-background animate-ping"></span>
              </div>
              <span className="text-xs">فروشنده شو!</span>
            </Link>
          )}
          {hasDashboardAccess && (
            <>
              <MobileNavItem
                href="/dashboard"
                icon={<LayoutDashboard />}
                label="داشبورد"
                isActive={pathname.startsWith("/dashboard")}
              />
              <div className="relative">
                <button
                  onClick={handleBellClick}
                  className="relative p-2 rounded-full"
                >
                  <Bell />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 block h-3 w-3 rounded-full bg-destructive border-2 border-background"></span>
                  )}
                </button>
                {isOpen && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-80 bg-popover rounded-lg shadow-xl border overflow-hidden">
                    {notificationDropdownContent}
                  </div>
                )}
              </div>
            </>
          )}
          <MobileNavItem
            href="#"
            icon={<LogOut />}
            label={status === "authenticated" ? "خروج" : "ورود"}
            isActive={false}
            onClick={(e) => {
              e.preventDefault();
              if (status === "authenticated") {
                setIsLogoutModalOpen(true);
              } else {
                window.location.href = "/auth";
              }
            }}
          />
        </nav>
      </header>
    </>
  );
}
