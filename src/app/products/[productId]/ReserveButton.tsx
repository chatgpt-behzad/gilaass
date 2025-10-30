// مسیر: src/app/products/[productId]/ReserveButton.tsx

"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ShoppingBag, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

// تعریف تایپ محلی برای سازگاری در کل کلاینت
type LocalUnitType = "COUNT" | "KILOGRAM" | "METER";

interface Product {
  id: string;
  availableUnits: number;
  unitType: LocalUnitType;
}

const unitLabels: Record<LocalUnitType, string> = {
  COUNT: "عدد",
  KILOGRAM: "کیلوگرم",
  METER: "متر",
};

export default function ReserveButton({ product }: { product: Product }) {
  const { status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [quantityOrdered, setQuantityOrdered] = useState(1);

  const handleReserve = async () => {
    if (status !== "authenticated") {
      toast.error("برای رزرو کردن، لطفا ابتدا وارد شوید.");
      router.push("/auth");
      return;
    }

    if (quantityOrdered <= 0 || quantityOrdered > product.availableUnits) {
      toast.error("مقدار وارد شده معتبر نیست یا از موجودی بیشتر است.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surpriseBagId: product.id,
          quantityOrdered: quantityOrdered,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "خطا در ثبت سفارش");
      }
      toast.success("سفارش شما ثبت شد! در حال انتقال به صفحه پرداخت...");
      router.push(`/checkout/${data.id}`);
    } catch (error) {
      toast.error((error as Error).message);
      setIsLoading(false);
    }
  };

  if (product.availableUnits <= 0) {
    return (
      <div className="w-full mt-4 bg-gray-300 text-gray-600 font-bold py-3 px-4 rounded-lg text-center">
        تمام شد
      </div>
    );
  }

  return (
    <>
      {product.unitType !== "COUNT" && (
        <div className="mt-4">
          <label
            htmlFor="quantity"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            مقدار مورد نظر ({unitLabels[product.unitType]})
          </label>
          <Input
            id="quantity"
            type="number"
            value={quantityOrdered}
            onChange={(e) => setQuantityOrdered(Number(e.target.value))}
            step="0.1"
            min="0.1"
            max={product.availableUnits}
            className="text-center font-bold"
          />
        </div>
      )}
      <button
        onClick={handleReserve}
        disabled={isLoading}
        className="w-full mt-4 bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <Loader2 className="animate-spin" />
        ) : (
          <ShoppingBag size={20} />
        )}
        {isLoading ? "در حال پردازش..." : "رزرو و پرداخت"}
      </button>
    </>
  );
}
