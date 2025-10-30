// مسیر: src/app/finance/settings/FeeManagerClient.tsx

"use client"; // این فایل کلاینت است

import { useFormState, useFormStatus } from "react-dom";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { updateCategoryFees } from "./actions";
import { Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Category {
  id: string;
  name: string;
  platformFeePercentage: string;
}

interface FeeManagerClientProps {
  categories: Category[];
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          در حال ذخیره...
        </>
      ) : (
        "ذخیره تغییرات"
      )}
    </Button>
  );
}

export default function FeeManagerClient({
  categories,
}: FeeManagerClientProps) {
  const [state, formAction] = useFormState(updateCategoryFees, {
    success: false,
    message: "",
  });

  useEffect(() => {
    if (state?.message) {
      if (state.success) {
        toast.success(state.message);
      } else {
        toast.error(state.message);
      }
    }
  }, [state]);

  return (
    <form
      action={formAction}
      className="bg-white p-8 rounded-lg shadow-md space-y-6"
    >
      <div className="border-b pb-4 mb-4">
        <h2 className="text-xl font-semibold text-gray-700">
          کارمزد بر اساس دسته‌بندی
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          درصد کارمزد پلتفرم را برای هر دسته‌بندی مشخص کنید. برای حذف کارمزد،
          کادر آن را خالی بگذارید.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
        {categories.map((category) => (
          <div key={category.id}>
            <label
              htmlFor={`fee-${category.id}`}
              className="block text-sm font-medium text-gray-900"
            >
              {category.name}
            </label>
            <div className="mt-2 relative rounded-md shadow-sm">
              <input
                type="hidden"
                name={`categoryId-${category.id}`}
                value={category.id}
              />
              <Input
                type="number"
                name={`fee-${category.id}`}
                id={`fee-${category.id}`}
                defaultValue={category.platformFeePercentage}
                className="block w-full pr-12 pl-4 py-2"
                placeholder="مثلا: 12.5"
                step="0.1"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">%</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500 flex items-center">
              <Info className="w-3 h-3 ml-1" />
              کارمزد فعلی:
              <span className="font-semibold mx-1">
                {category.platformFeePercentage
                  ? `${category.platformFeePercentage}%`
                  : "تعیین نشده"}
              </span>
            </p>
          </div>
        ))}
      </div>

      <div className="pt-6 border-t flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
