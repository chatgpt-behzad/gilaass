import { prisma } from "@/lib/prisma";
import { TicketClient } from "./_components/client";
// import moment from "jalali-moment"; // <-- این خط را حذف یا کامنت کنید
export default async function TicketsPage() {
  const tickets = await prisma.ticket.findMany({
    include: {
      user: {
        select: { name: true },
      },
      assignedTo: {
        select: { name: true },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
  // ما دیگر داده‌ها را اینجا فرمت نمی‌کنیم.
  // داده‌های خام 'tickets' را مستقیماً به کلاینت پاس می‌دهیم.
  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <TicketClient data={tickets} />
      </div>
    </div>
  );
}
