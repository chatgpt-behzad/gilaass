// مسیر: src/components/ImageUpload.tsx

"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import toast from "react-hot-toast";
import imageCompression from "browser-image-compression";
import { UploadCloud, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  children?: ReactNode;
  onUpload: (url: string) => void;
  className?: string;
}

export default function ImageUpload({
  children,
  onUpload,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // ===== شروع تغییرات =====
    // ۱. تعریف حداکثر حجم مجاز به مگابایت
    const MAX_FILE_SIZE_MB = 3;

    // ۲. بررسی حجم فایل قبل از هر کاری
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast.error(`حجم فایل نباید بیشتر از ${MAX_FILE_SIZE_MB} مگابایت باشد.`);
      // پاک کردن مقدار اینپوت تا کاربر بتواند دوباره همان فایل را (بعد از کاهش حجم) انتخاب کند
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return; // اجرای تابع را متوقف می‌کنیم
    }
    // ===== پایان تغییرات =====

    if (!file.type.startsWith("image/")) {
      toast.error("لطفا یک فایل از نوع عکس انتخاب کنید.");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("در حال فشرده‌سازی و آپلود عکس...");

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
    };

    try {
      const compressedFile = await imageCompression(file, options);
      const formData = new FormData();
      formData.append("file", compressedFile);
      formData.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
      );

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env
          .NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      toast.dismiss(toastId);

      if (data.secure_url) {
        onUpload(data.secure_url);
        toast.success("آپلود با موفقیت انجام شد.");
      } else {
        throw new Error(data.error?.message || "آپلود عکس با خطا مواجه شد.");
      }
    } catch (error) {
      toast.dismiss(toastId);
      const message =
        error instanceof Error ? error.message : "خطای ناشناخته در آپلود.";
      console.error("Image upload error:", error);
      toast.error(message);
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleClick = () => {
    if (!isUploading) {
      inputRef.current?.click();
    }
  };

  const DefaultContent = () => (
    <div className="flex flex-col items-center justify-center text-gray-500">
      <UploadCloud className="h-8 w-8" />
      <span className="mt-2 text-sm font-medium">آپلود عکس</span>
    </div>
  );

  return (
    <>
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        disabled={isUploading}
      />
      <div
        onClick={handleClick}
        className={cn(
          "flex items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors",
          !children && "w-32 h-32",
          className
        )}
        style={{ cursor: isUploading ? "not-allowed" : "pointer" }}
        aria-disabled={isUploading}
      >
        {isUploading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <Loader2 className="animate-spin h-6 w-6" />
            <span className="text-xs mt-2">در حال آپلود</span>
          </div>
        ) : (
          children || <DefaultContent />
        )}
      </div>
    </>
  );
}
