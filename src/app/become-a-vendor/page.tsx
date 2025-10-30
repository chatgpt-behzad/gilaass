// مسیر: src/app/become-a-vendor/page.tsx

"use client";

import { useState, useEffect, useMemo, FormEvent, ChangeEvent } from "react";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Store as StoreIcon } from "lucide-react"; // Renamed Store to StoreIcon
import { provinces, City } from "@/lib/locations";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { InteractiveMapProps } from "@/components/InteractiveMap"; // Import props type

interface Category {
  id: string;
  name: string;
}

interface FormData {
  name: string;
  address: string;
  province: string;
  city: string;
  categoryId: string;
  latitude: number;
  longitude: number;
}

interface ErrorWithMessage {
  message: string;
}

function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}

export default function BecomeAVendorPage() {
  const InteractiveMap = useMemo(
    () =>
      dynamic<InteractiveMapProps>(
        () => import("@/components/InteractiveMap"),
        {
          ssr: false,
          loading: () => (
            <div className="flex h-full w-full items-center justify-center bg-gray-100">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ),
        }
      ),
    []
  );

  const { status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    address: "",
    province: "",
    city: "",
    categoryId: "",
    latitude: 35.6892, // Default latitude
    longitude: 51.389, // Default longitude
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories");
        if (!response.ok) throw new Error("Failed to fetch categories");
        const data: Category[] = await response.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
        toast.error("خطا در دریافت لیست دسته‌بندی‌ها");
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (formData.province) {
      const selectedProvince = provinces.find(
        (p) => p.name === formData.province
      );
      setCities(selectedProvince ? selectedProvince.cities : []);
      setFormData((prev) => ({ ...prev, city: "" }));
    }
  }, [formData.province]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (lat: number, lng: number) => {
    setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== "authenticated") {
      toast.error("برای ثبت فروشگاه، لطفا ابتدا وارد شوید.");
      router.push("/auth");
      return;
    }
    if (!formData.categoryId) {
      toast.error("لطفا یک دسته‌بندی برای فروشگاه خود انتخاب کنید.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseData: any = await response.json();
      if (!response.ok) {
        throw new Error(responseData.error || "خطا در ثبت فروشگاه");
      }

      toast.success(
        "فروشگاه شما با موفقیت ثبت شد! برای فعال‌سازی داشبورد، لطفاً یک بار از حساب خود خارج و دوباره وارد شوید.",
        {
          duration: 10000,
          icon: "🎉",
          style: {
            border: "1px solid #15803d",
            padding: "16px",
            color: "#14532d",
            backgroundColor: "#dcfce7",
            textAlign: "center",
          },
        }
      );
      router.push("/dashboard");
    } catch (err: unknown) {
      if (isErrorWithMessage(err)) {
        toast.error(err.message);
      } else {
        toast.error("یک خطای ناشناخته رخ داد.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
            <StoreIcon className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold text-foreground">
            فروشنده شوید
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            با ثبت فروشگاه خود، به بهترین‌ها در نزدیک‌ترین فاصله از مشتریان
            تبدیل شوید.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-card p-6 sm:p-8 rounded-xl shadow-lg border"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="name"
                  className="block mb-2 font-semibold text-sm"
                >
                  نام فروشگاه
                </label>
                <Input
                  type="text"
                  name="name"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="مثلا: نانوایی برکت"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="categoryId"
                  className="block mb-2 font-semibold text-sm"
                >
                  دسته‌بندی فروشگاه
                </label>
                <select
                  name="categoryId"
                  id="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  required
                >
                  <option value="" disabled>
                    یک دسته‌بندی انتخاب کنید
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="province"
                  className="block mb-2 font-semibold text-sm"
                >
                  استان
                </label>
                <select
                  name="province"
                  id="province"
                  value={formData.province}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  required
                >
                  <option value="" disabled>
                    یک استان انتخاب کنید
                  </option>
                  {provinces.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="city"
                  className="block mb-2 font-semibold text-sm"
                >
                  شهر
                </label>
                <select
                  name="city"
                  id="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  required
                  disabled={!formData.province}
                >
                  <option value="" disabled>
                    یک شهر انتخاب کنید
                  </option>
                  {cities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="address"
                className="block mb-2 font-semibold text-sm"
              >
                آدرس دقیق
              </label>
              <Input
                type="text"
                name="address"
                id="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="خیابان اصلی، کوچه فرعی، پلاک ..."
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold text-sm">
                موقعیت مکانی روی نقشه
              </label>
              <div className="md:col-span-2 h-80 rounded-lg overflow-hidden border">
                <InteractiveMap
                  onLocationChange={handleLocationChange}
                  center={[formData.latitude, formData.longitude]}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-dashed">
              <Button
                type="submit"
                disabled={loading}
                className="w-full text-base font-bold py-6 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed"
                size="lg"
              >
                {loading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "ایجاد فروشگاه و ثبت‌نام نهایی"
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
