// مسیر: src/app/support/tickets/[ticketId]/_components/ReplyForm.tsx

"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { postReply } from "../actions"; // Server Action
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Loader2 } from "lucide-react";

// کامپوننت جدا برای دکمه ارسال
function SubmitButton() {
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

export default function ReplyForm({
  ticketId,
  onReplySuccess,
}: {
  ticketId: string;
  onReplySuccess: () => void; // یک پراپ برای رفرش کردن لیست پیام‌ها
}) {
  // ۱. از useFormState برای مدیریت وضعیت همین فرم استفاده می‌کنیم
  const [state, formAction] = useFormState(postReply, {
    success: false,
    message: "",
  });

  const formRef = useRef<HTMLFormElement>(null);

  // ۲. منطق نمایش toast و ریست کردن فرم را اینجا قرار می‌دهیم
  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        formRef.current?.reset(); // پاک کردن فرم در صورت موفقیت
        onReplySuccess(); // تابع والد را برای رفرش داده‌ها صدا می‌زنیم
      } else {
        toast.error(state.message);
      }
    }
  }, [state, onReplySuccess]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="ticketId" value={ticketId} />
      <Textarea
        name="content"
        placeholder="پاسخ خود را اینجا بنویسید..."
        rows={6}
        required
        disabled={state.success} // فرم را بعد از موفقیت غیرفعال می‌کنیم
      />
      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
