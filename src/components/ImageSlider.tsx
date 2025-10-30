// مسیر: src/components/ImageSlider.tsx

"use client";

import { useState } from "react";
import { CldImage } from "next-cloudinary";

type ImageSliderProps = {
  urls: string[];
};

export default function ImageSlider({ urls }: ImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? urls.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastSlide = currentIndex === urls.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  // اگر هیچ عکسی وجود نداشت، یک جایگزین نمایش بده
  if (!urls || urls.length === 0) {
    return (
      <div className="aspect-video w-full bg-gray-200 rounded-md flex items-center justify-center">
        <span className="text-gray-500">بدون عکس</span>
      </div>
    );
  }

  return (
    <div className="h-64 w-full relative group">
      {/* ===== شروع بخش بهینه‌شده ===== */}
      <CldImage
        src={urls[currentIndex]}
        alt="تصویر محصول"
        fill
        className="rounded-md object-cover duration-500"
        priority={currentIndex === 0} // اولین عکس را با اولویت بالاتر لود کن
        // این پراپ به مرورگر کمک می‌کند تصویر بهینه‌تری را دانلود کند
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
      {/* ===== پایان بخش بهینه‌شده ===== */}

      {/* دکمه قبلی */}
      <div
        onClick={goToPrevious}
        className="hidden group-hover:block absolute top-1/2 -translate-y-1/2 left-2 text-2xl p-1 bg-black/40 text-white cursor-pointer rounded-full"
      >
        ❮
      </div>

      {/* دکمه بعدی */}
      <div
        onClick={goToNext}
        className="hidden group-hover:block absolute top-1/2 -translate-y-1/2 right-2 text-2xl p-1 bg-black/40 text-white cursor-pointer rounded-full"
      >
        ❯
      </div>

      {/* نقطه‌های پایین اسلایدر */}
      <div className="flex justify-center absolute bottom-2 left-0 right-0">
        {urls.map((_, slideIndex) => (
          <div
            key={slideIndex}
            onClick={() => setCurrentIndex(slideIndex)}
            className={`cursor-pointer text-2xl ${
              currentIndex === slideIndex ? "text-white" : "text-gray-400"
            }`}
            style={{ transition: "color 0.3s" }}
          >
            •
          </div>
        ))}
      </div>
    </div>
  );
}
