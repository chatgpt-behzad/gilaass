// مسیر: src/components/dashboard/views/MyProfileView.tsx
"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Loader2, User } from "lucide-react";
import Link from "next/link";
// کامپوننتی که اطلاعات را نمایش می‌دهد را با نام اصلی خودش ایمپورت می‌کنیم
import { ProfileInfoCard } from "@/app/vendor/profile/_components/ProfileInfoCard";
import { PayoutInfoFormWrapper } from "@/app/vendor/profile/_components/PayoutInfoFormWrapper";

// تعریف نوع داده‌ها برای اطمینان از صحت اطلاعات دریافتی
interface StoreData {
  id: string;
  name: string;
  address: string;
  imageUrl: string | null;
  nationalId: string | null;
  bankCardNumber: string | null;
  bankIban: string | null;
  bankInfoVerified: boolean;
}

interface UserProfile {
  name: string | null;
  email: string | null;
  mobileNumber: string | null;
  store: StoreData | null;
}

export default function MyProfileView() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await fetch("/api/vendor/profile");
        // اگر کاربر فروشگاه نداشته باشد، این API خطا برمی‌گرداند که طبیعی است
        if (!response.ok) {
          // یک پروفایل پایه برای کاربر عادی ایجاد می‌کنیم
          const userResponse = await fetch("/api/auth/session");
          const sessionData = await userResponse.json();
          if (sessionData.user) {
            setProfile({
              name: sessionData.user.name,
              email: sessionData.user.email,
              mobileNumber: sessionData.user.mobileNumber || null,
              store: null,
            });
          } else {
            throw new Error("اطلاعات کاربر یافت نشد.");
          }
        } else {
          const data = await response.json();
          setProfile(data);
        }
      } catch (error) {
        toast.error((error as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center p-8">
        <p>خطا در بارگذاری اطلاعات پروفایل.</p>
      </div>
    );
  }

  // اگر کاربر فروشگاه داشته باشد، هر دو کارت را نمایش می‌دهیم
  if (profile.store) {
    return (
      <div className="space-y-8 max-w-6xl mx-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">پروفایل و تنظیمات</h1>
          <Link
            href="/dashboard?view=vendor-dashboard"
            className="text-sm text-blue-500 hover:underline"
          >
            &larr; بازگشت به داشبورد فروشگاه
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 space-y-8">
            <ProfileInfoCard user={profile} store={profile.store} />
          </div>
          <div className="lg:col-span-2">
            <PayoutInfoFormWrapper store={profile.store} />
          </div>
        </div>
      </div>
    );
  }

  // اگر کاربر عادی باشد، فقط اطلاعات پایه‌اش را نمایش می‌دهیم
  return (
    <div>
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-blue-100/60 p-3 rounded-lg">
            <User className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">پروفایل من</h1>
            <p className="text-muted-foreground mt-1">
              اطلاعات کاربری خود را در اینجا مشاهده کنید.
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-md border max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
          <div>
            <label className="block text-sm font-medium text-gray-500">
              نام کامل
            </label>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              {profile.name || "ثبت نشده"}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">
              نقش کاربری
            </label>
            <p className="mt-1 text-lg font-semibold text-blue-600">
              کاربر عادی
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-500">
              ایمیل
            </label>
            <p className="mt-1 text-lg text-gray-900">
              {profile.email || "ثبت نشده"}
            </p>
          </div>
        </div>
        <hr className="my-8" />
        <div className="mt-6 p-6 bg-green-50 rounded-lg border border-green-200">
          <h3 className="text-lg font-bold text-green-800">
            فروشگاه خود را راه بیندازید
          </h3>
          <p className="text-sm text-green-700 mt-2 mb-4">
            با پیوستن به فروشندگان گیلاس، کسب‌وکار خود را رشد دهید و به انتخاب
            اول مشتریان در محله‌تان تبدیل شوید.
          </p>
          <Link
            href="/become-a-vendor"
            className="inline-block px-6 py-2 text-sm font-bold text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
          >
            فروشنده شوید
          </Link>
        </div>
      </div>
    </div>
  );
}
