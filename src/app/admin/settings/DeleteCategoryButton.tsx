// مسیر: src/app/admin/settings/DeleteCategoryButton.tsx

"use client";

import { useTransition } from "react"; // ۱. فقط useTransition ایمپورت شده است
import toast from "react-hot-toast";
import { deleteCategory } from "./actions";
import { Trash2, Loader2 } from "lucide-react";

export default function DeleteCategoryButton({
  categoryId,
}: {
  categoryId: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    const confirmed = window.confirm(
      "آیا از حذف این دسته‌بندی مطمئن هستید؟ این عمل در صورت داشتن فروشگاه‌های متصل، انجام نخواهد شد."
    );
    if (!confirmed) {
      return;
    }

    startTransition(async () => {
      const result = await deleteCategory(categoryId);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-50 disabled:cursor-wait"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 size={18} />
      )}
    </button>
  );
}
