// مسیر: src/app/support/tickets/[ticketId]/page.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import moment from "jalali-moment";
import {
  Loader2,
  Ticket,
  User,
  Clock,
  CircleDot,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ReplyForm from "./_components/ReplyForm";
import TicketActions from "./_components/TicketActions";
import toast from "react-hot-toast";
import type { TicketStatus, TicketPriority } from "@prisma/client";

// تعریف نوع داده‌ها
interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: { id: string; name: string | null; role: string };
}
interface TicketDetails {
  id: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string | null };
  assignedTo: { id: string; name: string | null } | null;
  messages: Message[];
}

// کامپوننت‌های کمکی
const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const statusMap = {
    OPEN: { text: "باز", variant: "default" },
    ANSWERED: { text: "پاسخ داده شده", variant: "secondary" },
    CLOSED: { text: "بسته شده", variant: "destructive" },
  } as const;
  const currentStatus = statusMap[status] || {
    text: "نامشخص",
    variant: "outline",
  };
  return <Badge variant={currentStatus.variant}>{currentStatus.text}</Badge>;
};

const PriorityBadge = ({ priority }: { priority: TicketPriority }) => {
  const priorityMap = {
    LOW: { text: "کم", variant: "secondary" },
    MEDIUM: { text: "متوسط", variant: "default" },
    HIGH: { text: "فوری", variant: "destructive" },
  } as const;
  const currentPriority = priorityMap[priority] || {
    text: "نامشخص",
    variant: "outline",
  };
  return (
    <Badge variant={currentPriority.variant}>{currentPriority.text}</Badge>
  );
};

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-center">
    <div className="text-gray-500">{icon}</div>
    <span className="text-gray-600 font-medium mr-3">{label}:</span>
    <div className="mr-auto font-semibold text-gray-800">{value}</div>
  </div>
);

// کامپوننت اصلی صفحه
export default function TicketDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.ticketId as string;

  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTicket = useCallback(async () => {
    if (!ticketId) return;
    try {
      const res = await fetch(`/api/tickets/${ticketId}`);
      if (!res.ok) {
        throw new Error("دسترسی به این تیکت مجاز نیست یا تیکت وجود ندارد.");
      }
      const data: TicketDetails = await res.json();
      setTicket(data);
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("یک خطای ناشناخته رخ داد.");
      }
      router.push("/support/tickets");
    } finally {
      setIsLoading(false);
    }
  }, [ticketId, router]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-8 w-8 text-gray-500" />
      </div>
    );
  }

  if (!ticket) {
    return <div className="text-center p-8">تیکت یافت نشد.</div>;
  }

  const userName = ticket.user.name || ticket.user.email || "کاربر مهمان";

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 text-2xl font-bold text-gray-800">
            <Ticket className="h-7 w-7" />
            <span>{ticket.title}</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            شناسه تیکت: <span className="font-mono">{ticket.id}</span>
          </p>
        </div>
        <TicketActions ticket={{ id: ticket.id, status: ticket.status }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-md border">
            <h3 className="font-bold text-lg mb-4 border-b pb-3">
              اطلاعات تیکت
            </h3>
            <div className="space-y-4 text-sm">
              <InfoRow
                icon={<User size={16} />}
                label="کاربر"
                value={<p>{userName}</p>}
              />
              <InfoRow
                icon={<Clock size={16} />}
                label="ایجاد شده در"
                value={
                  <p>{moment(ticket.createdAt).locale("fa").format("LLL")}</p>
                }
              />
              <InfoRow
                icon={<CircleDot size={16} />}
                label="وضعیت"
                value={<StatusBadge status={ticket.status} />}
              />
              <InfoRow
                icon={<ShieldAlert size={16} />}
                label="اولویت"
                value={<PriorityBadge priority={ticket.priority} />}
              />
            </div>
          </div>
        </aside>

        <main className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-md border">
            <h3 className="font-bold text-lg mb-4">گفتگوها</h3>
            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
              {ticket.messages.map((message) => (
                <div key={message.id}>
                  <div className="flex justify-between items-center text-xs text-gray-500 mb-1">
                    <span className="font-semibold text-gray-700">
                      {message.sender.name || "کاربر"}
                      {message.sender.role !== "USER" && " (پشتیبانی)"}
                    </span>
                    <span>
                      {moment(message.createdAt).locale("fa").format("LLL")}
                    </span>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {message.content}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {ticket.status !== "CLOSED" && (
            <div className="bg-white p-6 rounded-lg shadow-md border">
              <h3 className="font-bold text-lg mb-4">ارسال پاسخ جدید</h3>
              <ReplyForm ticketId={ticket.id} onReplySuccess={fetchTicket} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
