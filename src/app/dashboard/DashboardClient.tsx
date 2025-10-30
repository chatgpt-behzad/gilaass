// مسیر: src/app/dashboard/DashboardClient.tsx
"use client";

import Sidebar from "@/components/dashboard/Sidebar";
import MyOrdersView from "@/components/dashboard/views/MyOrdersView";
import MyProfileView from "@/components/dashboard/views/MyProfileView";
import VendorDashboardView from "@/components/dashboard/views/VendorDashboardView";
import VendorProductsView from "@/components/dashboard/views/VendorProductsView";
import MyFavoritesView from "@/components/dashboard/views/MyFavoritesView";
import SupportTicketsView from "@/components/dashboard/views/SupportTicketsView";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import { redirect, useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

// ✅ ایمپورت‌های جدید از کتابخانه Ably
import { ChannelProvider } from "ably/react";
import { NOTIFICATION_CHANNEL } from "@/lib/ably-constants";

export type ViewType =
  | "my-profile"
  | "my-orders"
  | "my-favorites"
  | "vendor-dashboard"
  | "manage-products"
  | "support-tickets";

export default function DashboardClient() {
  const { status, data: session } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/auth");
    },
  });

  const router = useRouter();
  const searchParams = useSearchParams();

  const getInitialView = useCallback((): ViewType => {
    const viewFromUrl = searchParams.get("view") as ViewType | null;
    if (viewFromUrl) {
      return viewFromUrl;
    }
    return session?.user?.role === "VENDOR" ? "vendor-dashboard" : "my-orders";
  }, [searchParams, session?.user?.role]);

  const [activeView, setActiveView] = useState<ViewType>(getInitialView());

  useEffect(() => {
    const viewFromUrl = searchParams.get("view") as ViewType | null;
    const initialView = getInitialView();
    if (viewFromUrl !== activeView) {
      setActiveView(viewFromUrl || initialView);
    }
  }, [searchParams, activeView, getInitialView]);

  const handleSetView = (view: ViewType) => {
    setActiveView(view);
    router.push(`/dashboard?view=${view}`);
  };

  const ActiveViewComponent = useMemo(() => {
    switch (activeView) {
      case "my-orders": return MyOrdersView;
      case "my-profile": return MyProfileView;
      case "my-favorites": return MyFavoritesView;
      case "vendor-dashboard": return VendorDashboardView;
      case "manage-products": return VendorProductsView;
      case "support-tickets": return SupportTicketsView;
      default:
        return session?.user?.role === "VENDOR" ? VendorDashboardView : MyOrdersView;
    }
  }, [activeView, session?.user?.role]);

  if (status === "loading" || !session?.user?.role || ["ADMIN", "FINANCE_ADMIN", "SUPPORT"].includes(session.user.role)) {
    return (
      <div dir="rtl" className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin text-primary h-10 w-10" />
        <p className="mr-2">در حال هدایت به پنل شما...</p>
      </div>
    );
  }

  return (
    <div dir="rtl" className="flex min-h-screen bg-background">
      <Sidebar activeView={activeView} setActiveView={handleSetView} />
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        {/* ✅ تغییر اصلی: اضافه کردن ChannelProvider */}
        <ChannelProvider channelName={NOTIFICATION_CHANNEL}>
          {ActiveViewComponent ? (
            <ActiveViewComponent />
          ) : (
            <div>صفحه مورد نظر یافت نشد.</div>
          )}
        </ChannelProvider>
      </main>
    </div>
  );
}