"use client";
import React from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
// پراپ‌های کامپوننت اصلی
interface JalaliDatePickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
}
export function JalaliDatePicker({ value, onChange }: JalaliDatePickerProps) {
  // تابع برای تبدیل DateObject به Date استاندارد
  const handleDateChange = (date: DateObject | DateObject[] | null) => {
    if (date instanceof DateObject) {
      onChange(date.toDate());
    } else {
      onChange(undefined);
    }
  };
  return (
    <DatePicker
      // مقدار ورودی باید از نوع DateObject باشد
      value={value ? new DateObject({ date: value }) : undefined}
      onChange={handleDateChange}
      calendar={persian}
      locale={persian_fa}
      calendarPosition="bottom-right"
      containerClassName="w-full"
      // ===== شروع تغییر اصلی: استفاده صحیح از تابع render =====
      render={(stringDate, openCalendar) => {
        return (
          <Button
            type="button"
            variant={"outline"}
            className={cn(
              "w-full justify-start text-right font-normal",
              !stringDate && "text-muted-foreground"
            )}
            onClick={openCalendar} // از openCalendar که خود پکیج می‌دهد استفاده می‌کنیم
          >
            <CalendarIcon className="ml-2 h-4 w-4" />
            {stringDate || <span>تاریخ را انتخاب کنید</span>}
          </Button>
        );
      }}
      // ===== پایان تغییر اصلی =====
    />
  );
}
