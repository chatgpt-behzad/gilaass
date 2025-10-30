"use client";

import { useState, useEffect } from "react";

// این هوک یک مقدار (value) و یک زمان تاخیر (delay) می‌گیرد
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // یک تایمر تنظیم می‌کند که پس از زمان delay، مقدار جدید را آپدیت کند
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // اگر مقدار value قبل از پایان زمان delay تغییر کرد، تایمر قبلی را پاک می‌کند
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // این افکت فقط زمانی اجرا می‌شود که value یا delay تغییر کند

  return debouncedValue;
}
