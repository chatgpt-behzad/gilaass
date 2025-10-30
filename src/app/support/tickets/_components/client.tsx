"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Heading } from "@/components/ui/heading";
import { TicketColumn, columns } from "./columns";
// ===== شروع تغییرات =====
import type { Ticket } from "@prisma/client"; // انواع داده را از Prisma ایمپورت می‌کنیم
import moment from "jalali-moment"; // jalali-moment را اینجا ایمپورت می‌کنیم

// نوع داده ورودی از سرور را تعریف می‌کنیم
type TicketWithRelations = Ticket & {
  user: { name: string | null };
  assignedTo: { name: string | null } | null;
};

interface TicketClientProps {
  data: TicketWithRelations[];
}
// ===== پایان تغییرات =====

export const TicketClient: React.FC<TicketClientProps> = ({ data }) => {
  const router = useRouter();

  // ===== شروع تغییرات =====
  // داده‌ها را در سمت کلاینت به فرمت مورد نیاز جدول تبدیل می‌کنیم
  const formattedTickets: TicketColumn[] = data.map((item) => ({
    id: item.id,
    title: item.title,
    userName: item.user.name || "کاربر مهمان",
    status: item.status,
    priority: item.priority,
    assignedTo: item.assignedTo?.name || "اختصاص نیافته",
    updatedAt: moment(item.updatedAt).locale("fa").format("YYYY/MM/DD - HH:mm"),
  }));
  // ===== پایان تغییرات =====

  return (
    <>
      <div className="flex items-center justify-between">
        <Heading
          title={`تیکت‌ها (${data.length})`}
          description="تیکت‌های کاربران را در اینجا مدیریت کنید."
        />
        <Button onClick={() => router.push(`/support/tickets/new`)}>
          <Plus className="ml-2 h-4 w-4" /> تیکت جدید
        </Button>
      </div>
      {/* حالا داده‌های فرمت شده را به جدول پاس می‌دهیم */}
      <DataTable searchKey="title" columns={columns} data={formattedTickets} />
    </>
  );
};
