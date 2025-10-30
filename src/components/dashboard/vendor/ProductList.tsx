// مسیر: src/components/dashboard/vendor/ProductList.tsx

"use client";

import { CldImage } from "next-cloudinary";
import { Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Product {
  id: string;
  name: string;
  availableUnits: number;
  price: number;
  originalPrice: number;
  imageUrls: string[];
  description?: string | null;
  unitType: "COUNT" | "KILOGRAM" | "METER";
  pickupStartTime: string;
  pickupEndTime: string;
}

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
}

export default function ProductList({
  products,
  onEdit,
  onDelete,
}: ProductListProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md border">
      <h2 className="text-xl font-bold mb-4">لیست پیشنهادات شما</h2>
      <div className="space-y-4">
        {products.length > 0 ? (
          products.map((product) => (
            // ===== شروع تغییرات اصلی =====
            <div
              key={product.id}
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              {/* کانتینر اصلی که در موبایل ستونی و در دسکتاپ ردیفی است */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full gap-4">
                {/* بخش محتوا: در دسکتاپ کنار هم، در موبایل زیر هم */}
                <div className="flex flex-col md:flex-row md:items-center gap-4 flex-grow">
                  {/* عکس: در موبایل تمام عرض، در دسکتاپ اندازه ثابت */}
                  <CldImage
                    src={product.imageUrls?.[0] || "samples/food/placeholder"}
                    alt={product.name}
                    width={128}
                    height={128}
                    crop="fill"
                    className="rounded-md object-cover w-full h-32 md:w-16 md:h-16"
                  />

                  {/* اطلاعات متنی */}
                  <div className="flex-grow">
                    <p className="font-semibold text-gray-800">
                      {product.name}
                    </p>
                    <div className="flex items-baseline gap-x-4 gap-y-1 text-sm text-gray-600 flex-wrap mt-1">
                      <span>
                        قیمت:{" "}
                        <span className="font-bold">
                          {product.price.toLocaleString("fa-IR")}
                        </span>{" "}
                        تومان
                      </span>
                      <span>
                        موجودی:{" "}
                        <span className="font-bold">
                          {product.availableUnits}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* بخش دکمه‌ها: در موبایل در ابتدای ستون (سمت چپ)، در دسکتاپ در انتهای ردیف */}
                <div className="flex items-center gap-2 self-start md:self-auto">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onEdit(product)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => onDelete(product.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            // ===== پایان تغییرات اصلی =====
          ))
        ) : (
          <p className="text-center text-gray-500 py-8">
            هنوز پیشنهادی اضافه نکرده‌اید.
          </p>
        )}
      </div>
    </div>
  );
}
