// مسیر: src/app/support/tickets/[ticketId]/_components/SubmitButton.tsx
"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Send, Loader2 } from "lucide-react";

export function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
      ) : (
        <Send className="ml-2 h-4 w-4" />
      )}
      ارسال پاسخ
    </Button>
  );
}
