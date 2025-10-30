// مسیر: src/app/finance/settings/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Role } from "@prisma/client";

// ۱. این تایپ را برای خوانایی بهتر اضافه می‌کنیم
type ActionResult = {
  success: boolean;
  message: string;
};

// ۲. پارامتر prevState را به عنوان ورودی اول اضافه می‌کنیم
export async function updateCategoryFees(
  prevState: unknown,
  formData: FormData
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);

  if (
    !session?.user ||
    (session.user.role !== Role.ADMIN &&
      session.user.role !== Role.FINANCE_ADMIN)
  ) {
    // به جای throw کردن خطا، یک آبجکت نتیجه برمی‌گردانیم
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  const updates = [];

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("fee-")) {
      const categoryId = key.substring(4);
      const feeValue = value as string;

      const feeDecimal = feeValue
        ? new Prisma.Decimal(parseFloat(feeValue))
        : null;

      updates.push(
        prisma.category.update({
          where: { id: categoryId },
          data: { platformFeePercentage: feeDecimal },
        })
      );
    }
  }

  try {
    await prisma.$transaction(updates);
    revalidatePath("/finance/settings");
    return { success: true, message: "کارمزدها با موفقیت بروزرسانی شدند." };
  } catch (error) {
    console.error("Failed to update category fees:", error);
    return { success: false, message: "خطا در بروزرسانی کارمزدها." };
  }
}
