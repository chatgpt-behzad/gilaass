// مسیر: src/components/dashboard/vendor/ProductForm.tsx
"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { CldImage } from "next-cloudinary";
import { Loader2, XCircle, Info } from "lucide-react";
import ImageUpload from "@/components/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JalaliDatePicker } from "@/components/ui/JalaliDatePicker";

// تعریف تایپ‌ها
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

type ProductFormData = Omit<
  Product,
  "id" | "availableUnits" | "unitType" | "price" | "originalPrice"
> & {
  availableUnits: number | string;
  unitType: LocalUnitType | "";
  price: string;
  originalPrice: string;
};

interface ProductFormProps {
  productToEdit?: Partial<Product> | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const unitLabels: Record<LocalUnitType, string> = {
  COUNT: "عدد",
  KILOGRAM: "کیلوگرم",
  METER: "متر",
};

const initialFormState: ProductFormData = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  unitType: "",
  availableUnits: 1,
  imageUrls: [],
  pickupStartTime: "",
  pickupEndTime: "",
};

const formatPrice = (value: string): string => {
  if (!value) return "";
  const numberValue = parseInt(value.replace(/,/g, ""), 10);
  if (isNaN(numberValue)) return "";
  return numberValue.toLocaleString("en-US");
};

export default function ProductForm({
  productToEdit,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const router = useRouter();
  const isEditMode = !!productToEdit?.id;

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || "",
        description: productToEdit.description || "",
        price: productToEdit.price?.toString() || "",
        originalPrice: productToEdit.originalPrice?.toString() || "",
        unitType: productToEdit.unitType || "",
        availableUnits:
          productToEdit.availableUnits !== undefined
            ? Number(productToEdit.availableUnits)
            : 1,
        imageUrls: productToEdit.imageUrls || [],
        pickupStartTime: productToEdit.pickupStartTime || "",
        pickupEndTime: productToEdit.pickupEndTime || "",
      });
      if (productToEdit.pickupStartTime)
        setStartDate(new Date(productToEdit.pickupStartTime));
      if (productToEdit.pickupEndTime)
        setEndDate(new Date(productToEdit.pickupEndTime));
    } else {
      setFormData(initialFormState);
      setStartDate(undefined);
      setEndDate(undefined);
    }
  }, [productToEdit]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === "price" || name === "originalPrice") {
      const cleanValue = value.replace(/,/g, "");
      if (/^\d*$/.test(cleanValue)) {
        setFormData((prev) => ({
          ...prev,
          [name]: cleanValue,
        }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUnitTypeChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      unitType: value as LocalUnitType,
      availableUnits: 1,
    }));
  };
  const handleImageUpload = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: [...(prev.imageUrls || []), url],
    }));
  };
  const handleRemoveImage = (urlToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls?.filter((url) => url !== urlToRemove),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.imageUrls || formData.imageUrls.length === 0) {
      toast.error("لطفاً حداقل یک عکس برای محصول خود آپلود کنید.");
      return;
    }
    if (!formData.unitType) {
      toast.error("لطفاً واحد محصول را انتخاب کنید.");
      return;
    }
    if (!startDate || !endDate || endDate <= startDate) {
      toast.error("زمان شروع و پایان تحویل را به درستی وارد کنید.");
      return;
    }
    setIsSaving(true);
    const apiEndpoint = isEditMode
      ? `/api/products/${productToEdit?.id}`
      : "/api/products";
    const method = isEditMode ? "PUT" : "POST";
    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      originalPrice: parseFloat(formData.originalPrice),
      availableUnits: Number(formData.availableUnits),
      pickupStartTime: startDate.toISOString(),
      pickupEndTime: endDate.toISOString(),
    };
    try {
      const response = await fetch(apiEndpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "خطا در سرور" }));
        throw new Error(
          (errorData as { error: string }).error || "یک خطای ناشناخته رخ داد."
        );
      }
      toast.success(`محصول با موفقیت ${isEditMode ? "ویرایش" : "افزوده"} شد!`);
      router.refresh();
      onSuccess();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8 border">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-xl font-bold">
          {isEditMode ? `ویرایش: ${productToEdit?.name}` : "افزودن محصول جدید"}
        </h2>
        <Button variant="ghost" size="icon" onClick={onCancel}>
          <XCircle className="text-gray-500 hover:text-gray-800" />
        </Button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            عکس‌های محصول (حداقل یک عکس اجباری است)
          </label>
          <div className="flex flex-wrap gap-4 items-center">
            {formData.imageUrls?.map((url) => (
              <div key={url} className="relative w-24 h-24">
                <CldImage
                  src={url}
                  alt="پیش‌نمایش محصول"
                  width="96"
                  height="96"
                  crop="fill"
                  className="rounded-md object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(url)}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold border-2 border-white"
                >
                  ×
                </button>
              </div>
            ))}
            <ImageUpload
              onUpload={handleImageUpload}
              className="w-full border-2 border-dashed border-green-300 rounded-lg p-4 bg-white hover:bg-green-50 transition-colors md:h-24 md:w-24"
            >
              <span className="text-sm font-semibold text-green-600">
                + افزودن عکس
              </span>
            </ImageUpload>
          </div>
          <p className="mt-3 text-xs text-gray-500 flex items-center">
            <Info className="w-3.5 h-3.5 ml-1.5 flex-shrink-0" />
            افزودن عکس‌های واقعی و باکیفیت، اعتماد مشتری را جلب کرده و شانس فروش
            شما را به شدت افزایش می‌دهد.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              نام محصول
            </label>
            <Input
              id="name"
              name="name"
              value={formData.name || ""}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="unitType" className="text-sm font-medium">
              واحد محصول
            </label>
            <Select
              name="unitType"
              value={formData.unitType}
              onValueChange={handleUnitTypeChange}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="واحد را انتخاب کنید" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="COUNT">تعداد (عدد)</SelectItem>
                <SelectItem value="KILOGRAM">کیلوگرم (Kg)</SelectItem>
                <SelectItem value="METER">متر (m)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="availableUnits" className="text-sm font-medium">
            موجودی (
            {formData.unitType && unitLabels[formData.unitType]
              ? unitLabels[formData.unitType]
              : "واحد"}
            )
          </label>
          <Input
            id="availableUnits"
            name="availableUnits"
            type="number"
            value={formData.availableUnits}
            onChange={handleChange}
            required
            step={formData.unitType === "COUNT" ? "1" : "0.01"}
            min={formData.unitType === "COUNT" ? "1" : "0.01"}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">
            توضیحات
          </label>
          <Textarea
            id="description"
            name="description"
            value={formData.description || ""}
            onChange={handleChange}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="originalPrice" className="text-sm font-medium">
              قیمت اصلی بدون تخفیف (
              <span className="text-red-600 font-bold">تومان</span>)
            </label>
            <Input
              id="originalPrice"
              name="originalPrice"
              type="text"
              inputMode="numeric"
              value={formatPrice(formData.originalPrice)}
              onChange={handleChange}
              required
              className="text-left placeholder:text-right"
              dir="ltr"
              placeholder="مثلا: 1,000,000"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="price" className="text-sm font-medium">
              قیمت فروش با تخفیف (
              <span className="text-red-600 font-bold">تومان</span>)
            </label>
            <Input
              id="price"
              name="price"
              type="text"
              inputMode="numeric"
              value={formatPrice(formData.price)}
              onChange={handleChange}
              required
              className="text-left placeholder:text-right"
              dir="ltr"
              placeholder="مثلا: 500,000"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">زمان شروع تحویل</label>
            <JalaliDatePicker value={startDate} onChange={setStartDate} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">زمان پایان تحویل</label>
            <JalaliDatePicker value={endDate} onChange={setEndDate} />
          </div>
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            انصراف
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSaving ? (
              <Loader2 className="animate-spin" />
            ) : isEditMode ? (
              "ذخیره تغییرات"
            ) : (
              "افزودن محصول"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
