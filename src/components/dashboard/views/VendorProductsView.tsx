// مسیر: src/components/dashboard/views/VendorProductsView.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { Loader2, PlusCircle, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductForm from "../vendor/ProductForm";
import ProductList from "../vendor/ProductList";

type LocalUnitType = "COUNT" | "KILOGRAM" | "METER";

interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  originalPrice: number;
  unitType: LocalUnitType;
  availableUnits: number;
  imageUrls: string[];
  pickupStartTime: string;
  pickupEndTime: string;
}

interface ApiError {
  error: string;
}

function isApiError(data: unknown): data is ApiError {
  return typeof data === "object" && data !== null && "error" in data;
}

export default function VendorProductsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async (isInitialLoad = false) => {
    if (isInitialLoad) {
      setIsLoading(true);
    }
    try {
      const response = await fetch("/api/products");
      if (response.ok) {
        const data: Product[] = await response.json();
        setProducts(data);
      } else {
        throw new Error("Failed to fetch products");
      }
    } catch (error) {
      toast.error((error as Error).message || "خطا در دریافت لیست محصولات");
    } finally {
      if (isInitialLoad) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchProducts(true);
  }, [fetchProducts]);

  const handleDelete = async (productId: string) => {
    if (
      confirm(
        "آیا از حذف این پیشنهاد ویژه اطمینان دارید؟ این عمل قابل بازگشت نیست."
      )
    ) {
      try {
        const response = await fetch(`/api/products/${productId}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          const data: unknown = await response
            .json()
            .catch(() => ({ error: "خطا در حذف" }));
          if (isApiError(data)) {
            throw new Error(data.error);
          }
          throw new Error("خطا در حذف");
        }
        toast.success("پیشنهاد ویژه با موفقیت حذف شد.");
        fetchProducts(false);
      } catch (error: unknown) {
        if (error instanceof Error) {
          toast.error(error.message);
        } else {
          toast.error("یک خطای ناشناخته رخ داد.");
        }
      }
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormVisible(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsFormVisible(true);
  };

  const handleFormSuccess = useCallback(() => {
    setIsFormVisible(false);
    setEditingProduct(null);
    fetchProducts(false);
  }, [fetchProducts]);

  if (isLoading && products.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        <p className="mr-2">در حال بارگذاری پیشنهادات شما...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ===== شروع تغییرات اصلی در این بخش ===== */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 p-3 rounded-lg">
            <Box className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">مدیریت پیشنهادات ویژه</h1>
            <p className="text-muted-foreground mt-1">
              پیشنهادات ویژه خود را اضافه، ویرایش یا حذف کنید.
            </p>
          </div>
        </div>
        {!isFormVisible && (
          <Button onClick={handleAddNew} className="w-full md:w-auto">
            <PlusCircle size={20} className="ml-2" />
            افزودن پیشنهاد جدید
          </Button>
        )}
      </div>
      {/* ===== پایان تغییرات اصلی ===== */}

      {isFormVisible ? (
        <ProductForm
          productToEdit={editingProduct}
          onSuccess={handleFormSuccess}
          onCancel={() => setIsFormVisible(false)}
        />
      ) : (
        <ProductList
          products={products}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
