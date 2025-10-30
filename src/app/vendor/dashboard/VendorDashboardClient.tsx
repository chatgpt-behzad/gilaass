"use client";

import Sidebar from "@/components/dashboard/Sidebar";
import MyOrdersView from "@/components/dashboard/views/MyOrdersView";
import MyProfileView from "@/components/dashboard/views/MyProfileView";
import VendorDashboardView from "@/components/dashboard/views/VendorDashboardView";
import VendorProductsView from "@/components/dashboard/views/VendorProductsView";
import MyFavoritesView from "@/components/dashboard/views/MyFavoritesView";
import SupportTicketsView from "@/components/dashboard/views/SupportTicketsView";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { redirect, useSearchParams } from "next/navigation";
// import type { Role } from "@prisma/client"; // Role is implicitly typed in session.user.role


export type ViewType = // Exporting ViewType
  | "my-profile"
  | "my-orders"
  | "my-favorites"
  | "vendor-dashboard"
  | "manage-products"
  | "support-tickets";

// interface UserSession { // This specific interface might not be needed if session structure from next-auth is sufficient
//     id: string;
//     role: Role;
//     name?: string | null;
//     email?: string | null;
//     image?: string | null;
// }

// interface SessionData { // This specific interface might not be needed
//     user: UserSession;
//     expires: string; // ISO date string
// }


export default function VendorDashboardClient() {
  const { status, data: session } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/auth");
    },
  });

  const searchParams = useSearchParams();

  const getInitialView = useCallback((): ViewType => {
    const viewFromUrl = searchParams.get("view") as ViewType | null;
    if (viewFromUrl && ["my-profile", "my-orders", "my-favorites", "vendor-dashboard", "manage-products", "support-tickets"].includes(viewFromUrl)) {
        return viewFromUrl;
    }
    return session?.user?.role === "VENDOR" ? "vendor-dashboard" : "my-orders";
  }, [searchParams, session?.user?.role]);


  const [activeView, setActiveView] = useState<ViewType>(getInitialView);

  useEffect(() => {
    setActiveView(getInitialView());
  }, [getInitialView]);

  useEffect(() => {
    if (session?.user?.role) {
      const role = session.user.role;
      if (role === "ADMIN") redirect("/admin");
      if (role === "FINANCE_ADMIN") redirect("/finance");
      if (role === "SUPPORT") redirect("/support");
    }
  }, [session]);

  const renderView = () => {
    switch (activeView) {
      case "my-orders":
        return <MyOrdersView />;
      case "my-profile":
        return <MyProfileView />;
      case "my-favorites":
        return <MyFavoritesView />;
      case "vendor-dashboard":
        return <VendorDashboardView />;
      case "manage-products":
        return <VendorProductsView />;
      case "support-tickets":
        return <SupportTicketsView />;
      default:
        // Fallback to a default view based on role if activeView is somehow invalid
        return session?.user?.role === "VENDOR" ? (
          <VendorDashboardView />
        ) : (
          <MyOrdersView />
        );
    }
  };

  if (
    status === "loading" ||
    !session?.user?.role || // Ensure role exists
    (session.user.role && ["ADMIN", "FINANCE_ADMIN", "SUPPORT"].includes(session.user.role))
  ) {
    return (
      <div dir="rtl" className="flex justify-center items-center min-h-screen">
        در حال هدایت به پنل شما...
      </div>
    );
  }

  return (
    <div dir="rtl" className="flex min-h-screen bg-gray-50">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
        {renderView()}
      </main>
    </div>
  );
}
