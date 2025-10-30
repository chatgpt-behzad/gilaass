// مسیر: src/app/admin/settings/CategoryManagerClient.tsx

"use client"; // این فایل یک Client Component است

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { createCategory } from "./actions";
import DeleteCategoryButton from "./DeleteCategoryButton";
import EditCategoryModal from "./EditCategoryModal";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// تعریف تایپ‌ها
interface Category {
  id: string;
  name: string;
}

interface CategoryManagerClientProps {
  categories: Category[];
}

// کامپوننت دکمه با useFormStatus
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-wait"
    >
      {pending ? <Loader2 className="animate-spin" /> : "افزودن"}
    </Button>
  );
}

// کامپوننت اصلی کلاینت
export default function CategoryManagerClient({
  categories,
}: CategoryManagerClientProps) {
  const [state, formAction] = useFormState(createCategory, {
    success: false,
    message: "",
  });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        formRef.current?.reset();
      } else {
        toast.error(state.message);
      }
    }
  }, [state]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">مدیریت دسته‌بندی‌ها</h2>
      <form
        ref={formRef}
        action={formAction}
        className="flex items-start gap-4 mb-8"
      >
        <div className="flex-grow">
          <Input
            type="text"
            name="name"
            placeholder="نام دسته‌بندی جدید"
            className="w-full"
            required
          />
        </div>
        <SubmitButton />
      </form>

      <div className="space-y-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex justify-between items-center p-3 bg-gray-50 rounded-md"
          >
            <span className="font-medium text-gray-800">{category.name}</span>
            <div className="flex items-center gap-4">
              <EditCategoryModal category={category} />
              <DeleteCategoryButton categoryId={category.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
