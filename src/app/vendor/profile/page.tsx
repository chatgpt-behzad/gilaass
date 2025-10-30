// مسیر: src/app/vendor/profile/page.tsx

import { redirect } from "next/navigation";

// این صفحه دیگر به صورت مستقیم استفاده نمی‌شود.
// تمام منطق آن به کامپوننت MyProfileView در مسیر /dashboard?view=my-profile منتقل شده است.
// این فایل فقط برای هدایت کاربرانی که ممکن است آدرس قدیمی را داشته باشند، نگهداری می‌شود.
export default function OldVendorProfilePage() {
  redirect("/dashboard?view=my-profile");
}
