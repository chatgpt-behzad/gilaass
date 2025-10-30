// مسیر: src/app/support/tickets/[ticketId]/_components/TicketActions.tsx
"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { changeTicketStatus } from "../actions";
import { Button } from "@/components/ui/button";
import { Lock, Unlock, Loader2 } from "lucide-react";

interface TicketActionsProps {
  ticket: {
    id: string;
    status: string;
  };
}

export default function TicketActions({ ticket }: TicketActionsProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleStatusChange = async (newStatus: "CLOSED" | "OPEN") => {
    setIsLoading(true);
    const result = await changeTicketStatus(ticket.id, newStatus);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex gap-2">
      {ticket.status !== "CLOSED" ? (
        <Button
          variant="destructive"
          onClick={() => handleStatusChange("CLOSED")}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          ) : (
            <Lock className="ml-2 h-4 w-4" />
          )}
          بستن تیکت
        </Button>
      ) : (
        <Button
          variant="secondary"
          onClick={() => handleStatusChange("OPEN")}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          ) : (
            <Unlock className="ml-2 h-4 w-4" />
          )}
          باز کردن مجدد
        </Button>
      )}
    </div>
  );
}
