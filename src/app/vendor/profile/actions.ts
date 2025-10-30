// مسیر: src/app/vendor/profile/actions.ts
"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cloudinary } from "@/lib/cloudinary";

// Schema برای اعتبارسنجی اطلاعات بانکی
const payoutInfoSchema = z.object({
  nationalId: z
    .string()
    .min(10, { message: "کد ملی باید ۱۰ رقم باشد." })
    .max(10, { message: "کد ملی باید ۱۰ رقم باشد." })
    .regex(/^\d{10}$/, { message: "کد ملی باید فقط شامل عدد باشد." }),
  bankCardNumber: z
    .string()
    .min(16, { message: "شماره کارت باید ۱۶ رقم باشد." })
    .max(16, { message: "شماره کارت باید ۱۶ رقم باشد." })
    .regex(/^\d{16}$/, { message: "شماره کارت باید فقط شامل عدد باشد." }),
  bankIban: z
    .string()
    .min(24, { message: "شماره شبا باید ۲۴ رقم باشد." })
    .max(24, { message: "شماره شبا باید ۲۴ رقم باشد." })
    .regex(/^\d{24}$/, { message: "شماره شبا باید فقط شامل عدد باشد." }),
});

// تعریف نوع خروجی برای تمام اکشن‌ها
type ActionResult = {
  success: boolean;
  message: string;
};

// اکشن برای به‌روزرسانی اطلاعات بانکی
export async function updatePayoutInfo(
  prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    console.log("updatePayoutInfo called");

    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "VENDOR") {
      console.log("Unauthorized access attempt");
      return {
        success: false,
        message: "برای این عملیات باید به عنوان فروشنده وارد شوید.",
      };
    }

    console.log("Session validated for user:", session.user.id);

    // استخراج داده‌ها از FormData
    const data = {
      nationalId: formData.get("nationalId") as string,
      bankCardNumber: formData.get("bankCardNumber") as string,
      bankIban: formData.get("bankIban") as string,
    };

    console.log("Form data extracted:", data);

    // حذف فاصله‌ها و کاراکترهای اضافی
    data.nationalId = data.nationalId?.trim() ?? "";
    data.bankCardNumber = data.bankCardNumber?.replace(/\D/g, "") ?? "";
    data.bankIban = data.bankIban?.replace(/\D/g, "") ?? "";

    console.log("Cleaned data:", data);

    // اعتبارسنجی داده‌ها
    const result = payoutInfoSchema.safeParse(data);

    if (!result.success) {
      console.log("Validation failed:", result.error.errors);
      return {
        success: false,
        message: result.error.errors[0].message,
      };
    }

    console.log("Validation passed");

    // یافتن فروشگاه کاربر
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      console.log("No store found for user:", session.user.id);
      return { success: false, message: "فروشگاهی برای شما یافت نشد." };
    }

    console.log("Store found:", store.id);

    // بررسی تکراری نبودن شبا
    const existingStore = await prisma.store.findFirst({
      where: {
        bankIban: `IR${result.data.bankIban}`,
        id: { not: store.id }, // حذف خود فروشگاه از بررسی
      },
    });

    if (existingStore) {
      return {
        success: false,
        message: "این شماره شبا قبلاً برای فروشگاه دیگری ثبت شده است.",
      };
    }

    // به‌روزرسانی اطلاعات فروشگاه
    const updatedStore = await prisma.store.update({
      where: { id: store.id },
      data: {
        nationalId: result.data.nationalId,
        bankCardNumber: result.data.bankCardNumber,
        bankIban: `IR${result.data.bankIban}`,
        bankInfoVerified: false,
      },
    });

    console.log("Store updated successfully:", updatedStore.id);

    // رفرش مسیرها
    revalidatePath("/vendor/profile");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "اطلاعات مالی شما با موفقیت ذخیره شد و برای تایید ارسال گردید.",
    };
  } catch (error) {
    console.error("Error in updatePayoutInfo:", error);
    return {
      success: false,
      message: "خطایی در سمت سرور رخ داد. لطفاً دوباره تلاش کنید.",
    };
  }
}

// اکشن برای آپدیت عکس فروشگاه (با قابلیت حذف عکس قدیمی)
export async function updateStoreImage(
  storeId: string,
  imageUrl: string
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  try {
    // ۱. پیدا کردن اطلاعات فعلی فروشگاه برای گرفتن آدرس عکس قدیمی
    const currentStore = await prisma.store.findUnique({
      where: {
        id: storeId,
        ownerId: session.user.id,
      },
      select: {
        imageUrl: true,
      },
    });

    const oldImageUrl = currentStore?.imageUrl;

    // ۲. اگر عکس قدیمی وجود داشت، آن را از کلودینری حذف می‌کنیم
    if (oldImageUrl) {
      try {
        // استخراج public_id با روش اصلاح شده و مطمئن
        const publicIdMatch = oldImageUrl.match(/\/([^/]+)\.[a-zA-Z0-9]+$/);
        const publicId = publicIdMatch ? publicIdMatch[1] : null;

        if (publicId) {
          const deletionResult = await cloudinary.uploader.destroy(publicId);

          if (deletionResult.result !== "ok") {
            console.warn(
              `Cloudinary deletion failed, but proceeding. Reason: ${deletionResult.result}`
            );
          } else {
            console.log(`Successfully deleted old image: ${publicId}`);
          }
        }
      } catch (deleteError) {
        // اگر حذف با خطا مواجه شد، فقط آن را لاگ می‌کنیم و ادامه می‌دهیم
        console.error(
          "Failed to delete old image from Cloudinary:",
          deleteError
        );
      }
    }

    // ۳. آدرس عکس جدید را در دیتابیس ذخیره می‌کنیم
    await prisma.store.update({
      where: {
        id: storeId,
        ownerId: session.user.id,
      },
      data: { imageUrl },
    });

    // رفرش کردن مسیرها برای نمایش تغییرات
    revalidatePath("/vendor/profile");
    revalidatePath("/dashboard");
    return { success: true, message: "عکس با موفقیت بروزرسانی شد." };
  } catch (error) {
    console.error("Error updating store image:", error);
    return { success: false, message: "خطا در بروزرسانی عکس." };
  }
}
