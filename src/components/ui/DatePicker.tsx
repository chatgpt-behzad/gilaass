// مسیر: src/components/ui/DatePicker.tsx

"use client";

import * as React from "react";
// ===== شروع تغییر اصلی =====
// به جای date-fns-jalali از date-fns اصلی استفاده می‌کنیم
import { format } from "date-fns";
// ===== پایان تغییر اصلی =====
import { Calendar as CalendarIcon } from "lucide-react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
// ایمپورت faIR دیگر لازم نیست چون این تقویم میلادی است
// import { faIR } from "date-fns/locale";

export function DatePicker() {
  const [date, setDate] = React.useState<Date>();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal", // جهت را به چپ تغییر دادیم
            !date && "text-muted-foreground"
          )}
          dir="ltr" // جهت دکمه را ltr گذاشتیم
        >
          <CalendarIcon className="mr-2 h-4 w-4" /> {/* ml به mr تغییر کرد */}
          {date ? (
            format(date, "PPP") // دیگر نیازی به locale: faIR نیست
          ) : (
            <span>Pick a date</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <DayPicker
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
          // dir="rtl" و locale={faIR} حذف شدند چون این تقویم میلادی است
        />
      </PopoverContent>
    </Popover>
  );
}
