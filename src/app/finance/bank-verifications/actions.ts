// مسیر: src/app/finance/bank-verifications/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

type ActionResult = {
  success: boolean;
  message: string;
};

export async function verifyBankAccount(
  storeId: string,
  isApproved: boolean
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);

  if (
    !session?.user ||
    (session.user.role !== Role.ADMIN &&
      session.user.role !== Role.FINANCE_ADMIN)
  ) {
    return { success: false, message: "دسترسی غیر مجاز." };
  }

  try {
    const store = await prisma.store.update({
      where: {
        id: storeId,
      },
      data: {
        bankInfoVerified: isApproved,
      },
    });

    if (!store) {
      return { success: false, message: "فروشگاه یافت نشد." };
    }

    const notificationMessage = isApproved
      ? "اطلاعات بانکی شما با موفقیت تایید شد. اکنون می‌توانید محصولات خود را مدیریت کنید."
      : "اطلاعات بانکی شما رد شد. لطفا اطلاعات را در پروفایل خود بررسی و اصلاح کنید.";

    await prisma.notification.create({
      data: {
        userId: store.ownerId,
        message: notificationMessage,
        link: "/vendor/profile",
      },
    });

    revalidatePath("/finance/bank-verifications");

    return {
      success: true,
      message: `وضعیت فروشگاه با موفقیت به "${
        isApproved ? "تایید شده" : "رد شده"
      }" تغییر کرد.`,
    };
  } catch (error) {
    console.error("Error verifying bank account:", error);
    return { success: false, message: "خطا در پردازش درخواست." };
  }
}
