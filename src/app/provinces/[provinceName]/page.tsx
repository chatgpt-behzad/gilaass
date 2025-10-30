// مسیر: src/app/provinces/[provinceName]/page.tsx

import { provinces } from "@/lib/locations";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building } from "lucide-react";
import Image from "next/image";

interface ProvincePageProps {
  params: Promise<{ provinceName: string }>;
}

export default async function ProvincePage(props: ProvincePageProps) {
  const { provinceName } = await props.params;
  const decodedProvinceName = decodeURIComponent(provinceName);
  const province = provinces.find((p) => p.name === decodedProvinceName);

  if (!province) {
    notFound();
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-12 p-6 bg-card rounded-xl shadow-lg border flex flex-col items-center gap-6">
        <div className="relative h-48 w-full max-w-lg">
          {/* مسیر عکس حالا با استفاده از نام فارسی و encodeURIComponent ساخته می‌شود */}
          <Image
            src={`/provinces/${encodeURIComponent(province.name)}.svg`}
            alt={`نقشه استان ${province.name}`}
            fill
            className="object-contain"
            priority
          />
        </div>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900">
            استان {province.name}
          </h1>
          <p className="text-lg text-muted-foreground mt-2">
            شهر مورد نظر خود را برای مشاهده بازارچه‌ها و پیدا کردن بهترین‌ها
            انتخاب کنید.
          </p>
        </div>
      </div>

      {province.cities.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {province.cities.map((city) => (
            <Link
              href={`/markets/${encodeURIComponent(city.name)}`}
              key={city.name}
              className="group block p-4 bg-card rounded-lg border shadow-sm hover:shadow-primary/20 hover:border-primary/30 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted group-hover:bg-primary/10 transition-colors duration-300">
                  <Building className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {city.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-card rounded-lg shadow-md">
          <p className="text-xl text-muted-foreground">
            متاسفانه شهری برای استان «{province.name}» ثبت نشده است.
          </p>
        </div>
      )}
    </main>
  );
}
