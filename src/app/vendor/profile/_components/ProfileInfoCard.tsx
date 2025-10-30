// مسیر: src/app/vendor/profile/_components/ProfileInfoCard.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CldImage } from "next-cloudinary";
import ImageUpload from "@/components/ImageUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateStoreImage } from "../actions";
// ===== این خط حذف می‌شود =====
// import { Button } from "@/components/ui/button";
// =============================

interface ProfileInfoCardProps {
  user: {
    name: string | null;
    email: string | null;
    mobileNumber: string | null;
  };
  store: {
    id: string;
    name: string;
    address: string;
    imageUrl: string | null;
  };
}

export function ProfileInfoCard({ user, store }: ProfileInfoCardProps) {
  const [currentImageUrl, setCurrentImageUrl] = useState(store.imageUrl);

  const handleImageUpdate = async (url: string) => {
    const result = await updateStoreImage(store.id, url);

    if (result.success) {
      toast.success(result.message);
      setCurrentImageUrl(url);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>اطلاعات کاربری و فروشگاه</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className="relative w-32 h-32 mx-auto mb-4">
            <CldImage
              src={currentImageUrl || "samples/ecommerce/accessories-bag"}
              alt="عکس پروفایل فروشگاه"
              width={128}
              height={128}
              className="rounded-full object-cover border-4 border-gray-200 shadow-sm"
            />
          </div>

          <ImageUpload
            onUpload={handleImageUpdate}
            className="w-full border-2 border-dashed border-green-300 rounded-lg p-4 bg-white hover:bg-green-50 transition-colors"
          >
            <span className="text-green-600 font-semibold">تغییر عکس</span>
          </ImageUpload>

          <p className="text-xs text-muted-foreground mt-2 text-center">
            عکس مناسب تاثیر زیادی در فروش شما دارد. (حداکثر ۳ مگابایت)
          </p>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <InfoRow label="نام فروشگاه" value={store.name} />
          <InfoRow label="آدرس فروشگاه" value={store.address} />
          <InfoRow label="نام مالک" value={user.name} />
          <InfoRow label="شماره تلفن" value={user.mobileNumber} />
          <InfoRow label="ایمیل" value={user.email} />
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-sm font-bold text-gray-500">{label}</p>
      <p className="p-3 bg-gray-50 dark:bg-gray-800 rounded-md mt-1 text-sm">
        {value || "-"}
      </p>
    </div>
  );
}
