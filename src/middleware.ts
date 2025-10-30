// مسیر: src/middleware.ts

import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  // این تابع حالا فقط برای خواندن نقش کاربر و اضافه کردن آن به هدرها استفاده می‌شود
  // هیچ منطق ریدایرکتی در اینجا وجود ندارد.
  function middleware(request: NextRequestWithAuth) {
    // اگر توکن وجود دارد و نقش کاربر در توکن مشخص است
    if (
      request.nextUrl.pathname.startsWith("/dashboard") &&
      request.nextauth.token
    ) {
      const userRole = request.nextauth.token.role;

      // اگر کاربر ادمین، مالی یا پشتیبانی است، او را به پنل مربوطه هدایت کن
      if (
        userRole === "ADMIN" &&
        !request.nextUrl.pathname.startsWith("/admin")
      ) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      if (
        userRole === "FINANCE_ADMIN" &&
        !request.nextUrl.pathname.startsWith("/finance")
      ) {
        return NextResponse.redirect(new URL("/finance", request.url));
      }
      if (
        userRole === "SUPPORT" &&
        !request.nextUrl.pathname.startsWith("/support")
      ) {
        return NextResponse.redirect(new URL("/support", request.url));
      }
    }
    // در غیر این صورت، اجازه بده درخواست به مسیر خود ادامه دهد
    return NextResponse.next();
  },
  {
    callbacks: {
      // این callback تعیین می‌کند که middleware چه زمانی اجرا شود.
      // اگر کاربر توکن معتبر داشته باشد، authorized برابر true است.
      authorized: ({ token }) => !!token,
    },
    pages: {
      // اگر authorized برابر false باشد، کاربر به این آدرس هدایت می‌شود.
      signIn: "/auth",
    },
  }
);

// مسیرهایی که نیاز به احراز هویت دارند
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/finance/:path*",
    "/support/:path*",
    "/vendor/:path*",
    "/profile/:path*",
    "/checkout/:path*",
    "/become-a-vendor",
  ],
};
