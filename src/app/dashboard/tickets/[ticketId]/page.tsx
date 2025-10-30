// مسیر: src/app/dashboard/tickets/[ticketId]/page.tsx
"use client";

import { useEffect, useState, useRef, useCallback } from "react"; // Added useCallback
import { useParams, useRouter } from "next/navigation";
import { useFormState, useFormStatus } from "react-dom";
import toast from "react-hot-toast";
import moment from "jalali-moment";
import { Loader2, ArrowRight, Send } from "lucide-react";
import Link from "next/link";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { postUserReply } from "./actions";

// تعریف نوع داده‌ها
interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: {
    name: string | null;
    role: string;
  };
}

interface TicketDetails {
  id: string;
  title: string;
  status: string;
  messages: Message[];
}

const MessageBubble = ({
  message,
  isSenderSupport,
}: {
  message: Message;
  isSenderSupport: boolean;
}) => (
  <div
    className={`flex w-full ${
      isSenderSupport ? "justify-start" : "justify-end"
    }`}
  >
    <div className="max-w-xl">
      <div
        className={`rounded-2xl px-5 py-3 ${
          isSenderSupport
            ? "bg-gray-200 text-gray-800 rounded-bl-none"
            : "bg-blue-600 text-white rounded-br-none"
        }`}
      >
        <p className="text-sm font-semibold mb-1">
          {message.sender.name || (isSenderSupport ? "پشتیبانی" : "شما")}
          {isSenderSupport && message.sender.name && " (پشتیبانی)"}
        </p>
        <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>
      <p
        className={`text-xs mt-1 opacity-70 ${
          isSenderSupport ? "text-right" : "text-left"
        } mx-2`}
      >
        {moment(message.createdAt).locale("fa").fromNow()}
      </p>
    </div>
  </div>
);

function UserReplyForm({
  ticketId,
  onReplySuccess,
}: {
  ticketId: string;
  onReplySuccess: () => void;
}) {
  const [state, formAction] = useFormState(postUserReply, {
    success: false,
    message: "",
  });
  const formRef = useRef<HTMLFormElement>(null);
  const { pending } = useFormStatus();

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        formRef.current?.reset();
        onReplySuccess();
      } else {
        toast.error(state.message);
      }
    }
  }, [state, onReplySuccess]);

  return (
    <form ref={formRef} action={formAction} className="relative">
      <input type="hidden" name="ticketId" value={ticketId} />
      <Textarea
        name="content"
        placeholder="پاسخ خود را اینجا بنویسید..."
        rows={4}
        required
        className="w-full rounded-lg border-gray-300 p-4 pr-12 text-sm shadow-sm"
        disabled={pending}
      />
      <div className="absolute top-3 right-3">
        <Button
          type="submit"
          size="icon"
          className="h-8 w-8 rounded-full"
          disabled={pending}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
    </form>
  );
}

export default function UserTicketChatPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.ticketId as string;
  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const fetchTicket = useCallback(async () => { // Wrapped in useCallback
    if (!ticketId) return;
    setIsLoading(true);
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
      router.push("/dashboard?view=support-tickets");
    } finally {
      setIsLoading(false);
    }
  }, [ticketId, router]); // Added router to dependencies

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]); // Now depends on the memoized fetchTicket

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [ticket]);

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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard?view=support-tickets"
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowRight size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">
          موضوع: {ticket.title}
        </h1>
      </div>

      <div
        className="bg-white p-4 sm:p-6 rounded-lg shadow-md border flex flex-col"
        style={{ height: "calc(100vh - 12rem)" }}
      >
        <div
          ref={chatContainerRef}
          className="space-y-6 overflow-y-auto p-4 flex-grow custom-scrollbar"
        >
          {ticket.messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isSenderSupport={msg.sender.role !== "USER"}
            />
          ))}
        </div>

        <div className="mt-6 pt-6 border-t">
          {ticket.status !== "CLOSED" ? (
            <UserReplyForm ticketId={ticket.id} onReplySuccess={fetchTicket} />
          ) : (
            <div className="text-center p-4 bg-red-50 text-red-700 rounded-lg">
              <p className="font-semibold">
                این تیکت توسط پشتیبانی بسته شده است.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
