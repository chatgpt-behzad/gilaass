// مسیر: src/app/support/tickets/_components/columns.tsx

"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { TicketStatus, TicketPriority } from "@prisma/client";

// ... (بقیه کد و کامپوننت‌های Badge بدون تغییر) ...

export type TicketColumn = {
  id: string;
  title: string;
  userName: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo: string;
  updatedAt: string;
};

const StatusBadge = ({ status }: { status: TicketColumn["status"] }) => {
  const variant = {
    OPEN: "default",
    ANSWERED: "secondary",
    CLOSED: "destructive",
  }[status] as "default" | "secondary" | "destructive" | undefined;

  const text = {
    OPEN: "باز",
    ANSWERED: "پاسخ داده شده",
    CLOSED: "بسته شده",
  }[status];

  return <Badge variant={variant || "default"}>{text || status}</Badge>;
};

const PriorityBadge = ({
  priority,
}: {
  priority: TicketColumn["priority"];
}) => {
  const variant = {
    LOW: "secondary",
    MEDIUM: "default",
    HIGH: "destructive",
  }[priority] as "default" | "secondary" | "destructive" | undefined;

  const text = {
    LOW: "پایین",
    MEDIUM: "متوسط",
    HIGH: "فوری",
  }[priority];

  return <Badge variant={variant || "default"}>{text || priority}</Badge>;
};

const TicketActionsCell = ({ ticket }: { ticket: TicketColumn }) => {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">باز کردن منو</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      {/* ===== شروع تغییر اصلی ===== */}
      {/* پراپ dir="rtl" از اینجا حذف شد */}
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>عملیات</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => router.push(`/support/tickets/${ticket.id}`)}
        >
          مشاهده و پاسخ
        </DropdownMenuItem>
      </DropdownMenuContent>
      {/* ===== پایان تغییر اصلی ===== */}
    </DropdownMenu>
  );
};

export const columns: ColumnDef<TicketColumn>[] = [
  {
    accessorKey: "title",
    header: "عنوان",
  },
  {
    accessorKey: "userName",
    header: "کاربر",
  },
  {
    accessorKey: "status",
    header: "وضعیت",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "priority",
    header: "اولویت",
    cell: ({ row }) => <PriorityBadge priority={row.original.priority} />,
  },
  {
    accessorKey: "assignedTo",
    header: "اختصاص به",
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          آخرین بروزرسانی
          <ArrowUpDown className="mr-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return <TicketActionsCell ticket={row.original} />;
    },
  },
];
