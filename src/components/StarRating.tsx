// مسیر: src/components/StarRating.tsx

"use client";

import { useState } from "react";

type StarRatingProps = {
  rating: number;
  setRating?: (rating: number) => void;
  disabled?: boolean;
};

export default function StarRating({
  rating,
  setRating,
  disabled = false,
}: StarRatingProps) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center" dir="ltr">
      {[...Array(5)].map((_, index) => {
        const starValue = index + 1;
        return (
          <button
            type="button"
            key={starValue}
            className={`text-3xl transition-colors ${
              starValue <= (hover || rating)
                ? "text-yellow-400"
                : "text-gray-300"
            } ${!disabled ? "cursor-pointer" : "cursor-default"}`}
            // ===== شروع تغییر اصلی =====
            // قبل از فراخوانی setRating، وجود آن را چک می‌کنیم
            onClick={() => {
              if (!disabled && setRating) {
                setRating(starValue);
              }
            }}
            // ===== پایان تغییر اصلی =====

            onMouseEnter={() => !disabled && setHover(starValue)}
            onMouseLeave={() => !disabled && setHover(0)}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
