// مسیر: src/app/finance/bank-verifications/page.tsx

import moment from "jalali-moment";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { VerificationClient } from "./_components/client";
import { VerificationColumn } from "./_components/columns";

// این یک کامپوننت سرور است
export default async function BankVerificationsPage() {
  const session = await getServerSession(authOptions);
  if (
    !session?.user ||
    (session.user.role !== Role.ADMIN &&
      session.user.role !== Role.FINANCE_ADMIN)
  ) {
    redirect("/finance");
  }

  const stores = await prisma.store.findMany({
    where: {
      bankInfoVerified: false,
      nationalId: { not: null },
    },
    include: {
      owner: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  // فرمت کردن داده‌ها برای نمایش در جدول
  const formattedData: VerificationColumn[] = stores.map((item) => ({
    id: item.id,
    storeName: item.name,
    ownerName: item.owner.name || "-",
    ownerMobile: item.owner.mobileNumber || "-",
    nationalId: item.nationalId || "-",
    bankCardNumber: item.bankCardNumber || "-",
    bankIban: item.bankIban || "-",
    lastUpdate: moment(item.updatedAt)
      .locale("fa")
      .format("YYYY/MM/DD - HH:mm"),
  }));

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <VerificationClient data={formattedData} />
      </div>
    </div>
  );
}
