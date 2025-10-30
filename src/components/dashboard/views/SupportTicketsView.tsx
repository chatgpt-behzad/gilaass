// مسیر: src/components/dashboard/views/SupportTicketsView.tsx
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import Link from "next/link";
import { Loader2, MessageCircle, PlusCircle } from "lucide-react";
import moment from "jalali-moment";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type TicketPriority = "LOW" | "MEDIUM" | "HIGH";
type TicketStatus = "OPEN" | "ANSWERED" | "CLOSED";

interface Ticket {
  id: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  updatedAt: string;
}

const formSchema = z.object({
  title: z.string().min(5, "عنوان باید حداقل ۵ کاراکتر باشد."),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  message: z.string().min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد."),
});

type FormSchemaType = z.infer<typeof formSchema>;

export default function SupportTicketsView() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      priority: "MEDIUM",
      message: "",
    },
  });

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/tickets");
      if (!res.ok) throw new Error("Failed to fetch tickets");
      const data: Ticket[] = await res.json();
      setTickets(data);
    } catch (error) {
      toast.error((error as Error).message || "خطا در دریافت تیکت‌ها");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  async function onSubmit(values: FormSchemaType) {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(
          (errorData as { message?: string })?.message || "خطا در ارسال تیکت"
        );
      }
      toast.success("تیکت شما با موفقیت ارسال شد.");
      form.reset();
      setShowForm(false);
      fetchTickets();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("یک خطای ناشناخته در ارسال تیکت رخ داد.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* ===== شروع تغییرات اصلی در این بخش ===== */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-blue-100/60 p-3 rounded-lg">
            <MessageCircle className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">پشتیبانی</h1>
            <p className="text-muted-foreground mt-1">
              مشکلات و سوالات خود را از طریق تیکت با ما در میان بگذارید.
            </p>
          </div>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="w-full md:w-auto" // تمام‌عرض در موبایل، خودکار در دسکتاپ
        >
          <PlusCircle size={20} className="ml-2" />
          {showForm ? "بستن فرم" : "ایجاد تیکت جدید"}
        </Button>
      </div>
      {/* ===== پایان تغییرات اصلی ===== */}

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border animate-in fade-in-0 zoom-in-95">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>عنوان تیکت</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="مثلا: مشکل در پرداخت سفارش"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اولویت</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="اولویت را انتخاب کنید" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="LOW">کم</SelectItem>
                        <SelectItem value="MEDIUM">متوسط</SelectItem>
                        <SelectItem value="HIGH">فوری</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>پیام شما</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="لطفا مشکل خود را با جزئیات شرح دهید..."
                        {...field}
                        rows={5}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                )}
                ارسال تیکت
              </Button>
            </form>
          </Form>
        </div>
      )}

      <div className="bg-white p-4 md:p-6 rounded-lg shadow-md border">
        <h2 className="text-xl font-bold mb-4">تیکت‌های شما</h2>
        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="animate-spin h-8 w-8 text-gray-400" />
          </div>
        ) : tickets.length > 0 ? (
          <div className="border rounded-md divide-y divide-gray-200">
            {tickets.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/dashboard/tickets/${ticket.id}`}
                className="block p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{ticket.title}</p>
                    <p className="text-xs text-gray-500">
                      آخرین بروزرسانی:{" "}
                      {moment(ticket.updatedAt).locale("fa").fromNow()}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center py-8 text-gray-500">
            شما هنوز هیچ تیکتی ثبت نکرده‌اید.
          </p>
        )}
      </div>
    </div>
  );
}
