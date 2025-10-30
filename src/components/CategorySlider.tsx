// مسیر: src/components/CategorySlider.tsx

"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

// import type { Category } from "@prisma/client"; // این ایمپورت را حذف می‌کنیم
import { cn } from "@/lib/utils";
import {
  Coffee, Wheat, Apple, UtensilsCrossed, Cake,
  ShoppingCart, Nut, Sparkles, List,
} from "lucide-react";

const categoryIcons: { [key: string]: React.ElementType } = {
  کافه: Coffee,
  نانوایی: Wheat,
  میوه‌فروشی: Apple,
  رستوران: UtensilsCrossed,
  شیرینی‌فروشی: Cake,
  سوپرمارکت: ShoppingCart,
  "آجیل و خشکبار": Nut,
  غیره: Sparkles,
};

// ===== شروع تغییر اصلی =====
// یک تایپ محلی فقط با فیلدهای مورد نیاز تعریف می‌کنیم
interface SimpleCategory {
  id: string;
  name: string;
}

interface CategorySliderProps {
  categories: SimpleCategory[]; // از تایپ جدید استفاده می‌کنیم
  activeCategoryId: string | null;
  onCategoryClick: (id: string | null) => void;
}
// ===== پایان تغییر اصلی =====

export default function CategorySlider({
  categories,
  activeCategoryId,
  onCategoryClick,
}: CategorySliderProps) {
  // ... بقیه کد کامپوننت بدون تغییر باقی می‌ماند
  return (
    <div className="relative">
      <Swiper
        modules={[Navigation]}
        spaceBetween={16}
        slidesPerView="auto"
        navigation
        className="category-slider"
      >
        <SwiperSlide style={{ width: "auto" }}>
          <button
            onClick={() => onCategoryClick(null)}
            className={cn(
              "flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-2xl border transition-all duration-300",
              activeCategoryId === null
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground hover:border-primary/50"
            )}
          >
            <List className="h-8 w-8" />
            <span className="mt-2 text-sm font-semibold">همه</span>
          </button>
        </SwiperSlide>

        {categories.map((category) => {
          const Icon = categoryIcons[category.name] || Sparkles;
          return (
            <SwiperSlide key={category.id} style={{ width: "auto" }}>
              <button
                onClick={() => onCategoryClick(category.id)}
                className={cn(
                  "flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-2xl border transition-all duration-300",
                  activeCategoryId === category.id
                    ? "bg-primary text-primary-foreground border-primary shadow-lg"
                    : "bg-card text-muted-foreground hover:border-primary/50 hover:text-primary"
                )}
              >
                <Icon className="h-8 w-8" />
                <span className="mt-2 text-sm font-semibold">
                  {category.name}
                </span>
              </button>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}