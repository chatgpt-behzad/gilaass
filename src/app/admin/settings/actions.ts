// مسیر: src/app/admin/settings/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// تعریف یک نوع استاندارد برای خروجی تمام اکشن‌ها
type ActionResult = {
  success: boolean;
  message: string;
};

// --- اکشن برای ایجاد دسته‌بندی ---
export async function createCategory(
  prevState: unknown, // پارامتر اول برای useFormState
  formData: FormData
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  const name = formData.get("name") as string;
  if (!name || name.trim() === "") {
    return { success: false, message: "نام دسته‌بندی نمی‌تواند خالی باشد." };
  }

  try {
    const existingCategory = await prisma.category.findUnique({
      where: { name },
    });
    if (existingCategory) {
      return {
        success: false,
        message: "دسته‌بندی با این نام از قبل وجود دارد.",
      };
    }

    await prisma.category.create({
      data: { name },
    });

    revalidatePath("/admin/settings");
    return {
      success: true,
      message: `دسته‌بندی «${name}» با موفقیت ایجاد شد.`,
    };
  } catch (error) {
    console.error("CREATE_CATEGORY_ERROR", error);
    return { success: false, message: "خطا در ایجاد دسته‌بندی." };
  }
}

// --- اکشن برای حذف دسته‌بندی ---
// این اکشن نیازی به prevState ندارد چون از فرم ساده‌تری استفاده می‌شود.
export async function deleteCategory(
  categoryId: string
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  try {
    // برای جلوگیری از حذف دسته‌بندی‌هایی که به فروشگاه‌ها متصل هستند
    const storeCount = await prisma.store.count({
      where: { categoryId },
    });

    if (storeCount > 0) {
      return {
        success: false,
        message: `امکان حذف وجود ندارد. ${storeCount} فروشگاه به این دسته‌بندی متصل است.`,
      };
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    revalidatePath("/admin/settings");
    return { success: true, message: "دسته‌بندی با موفقیت حذف شد." };
  } catch (error) {
    console.error("DELETE_CATEGORY_ERROR", error);
    return { success: false, message: "خطا در حذف دسته‌بندی." };
  }
}

// --- اکشن برای ویرایش دسته‌بندی ---
export async function updateCategory(
  categoryId: string,
  formData: FormData
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  const newName = formData.get("newName") as string;
  if (!newName || newName.trim() === "") {
    return { success: false, message: "نام دسته‌بندی نمی‌تواند خالی باشد." };
  }

  try {
    // چک کردن اینکه آیا نام جدید تکراری نیست (به جز برای خود این دسته‌بندی)
    const existingCategory = await prisma.category.findFirst({
      where: {
        name: newName,
        id: { not: categoryId },
      },
    });

    if (existingCategory) {
      return {
        success: false,
        message: "دسته‌بندی دیگری با این نام وجود دارد.",
      };
    }

    await prisma.category.update({
      where: { id: categoryId },
      data: { name: newName },
    });

    revalidatePath("/admin/settings");
    return { success: true, message: "نام دسته‌بندی با موفقیت ویرایش شد." };
  } catch (error) {
    console.error("UPDATE_CATEGORY_ERROR", error);
    return { success: false, message: "خطا در ویرایش دسته‌بندی." };
  }
}

// --- اکشن برای ویرایش صفحات استاتیک ---
export async function updateStaticPage(
  slug: string,
  content: string
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  try {
    await prisma.staticPage.update({
      where: { slug },
      data: { content },
    });

    revalidatePath("/admin/settings");
    revalidatePath(`/${slug}`);

    return { success: true, message: "محتوای صفحه با موفقیت ذخیره شد." };
  } catch (error) {
    console.error("UPDATE_STATIC_PAGE_ERROR", error);
    return { success: false, message: "خطا در ذخیره محتوای صفحه." };
  }
}
