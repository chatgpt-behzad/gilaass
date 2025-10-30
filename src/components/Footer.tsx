// مسیر: src/components/Footer.tsx

import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  CircleDollarSign,
  Users,
  MessageSquare,
  Instagram,
} from "lucide-react";

const features = [
  { text: "پرداخت امن از درگاه بانکی", icon: <ShieldCheck /> },
  { text: "تضمین بازگشت وجه توسط گیلاس", icon: <CircleDollarSign /> },
  { text: "ارتباط مستقیم با آدم‌ها", icon: <Users /> },
  { text: "پشتیبانی آنلاین و تلفنی", icon: <MessageSquare /> },
];

const Footer = () => {
  return (
    <footer className="w-full bg-gray-900 mt-auto" dir="rtl">
      <div className="container mx-auto px-4 text-gray-300 pt-12">
        {/* بخش features بدون تغییر */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-gray-700 text-center">
          {features.map((feature, index) => (
            <div key={index} className="flex flex-col items-center gap-3">
              <div className="text-green-400 [&>svg]:w-8 [&>svg]:h-8">
                {feature.icon}
              </div>
              <p className="text-sm font-semibold">{feature.text}</p>
            </div>
          ))}
        </div>
        {/* بخش لینک‌ها بدون تغییر */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-12 py-10 text-center">
          {/* ... محتوای این بخش بدون تغییر باقی می‌ماند ... */}
          <div className="col-span-2 md:col-span-1 flex flex-col items-center">
            <Link href="/" className="flex flex-col items-center gap-3">
              <Image
                src="/logo-gilas.png"
                alt="لوگوی گیلاس"
                width={40}
                height={40}
              />
              <span className="text-2xl font-bold text-white">گیلاس</span>
            </Link>
            <p className="mt-4 text-sm text-gray-400 max-w-xs text-center">
              از نزدیک‌ترین‌ها بخر، بهترین‌ها رو ببر
            </p>
          </div>

          <div className="flex flex-col items-center">
            <h3 className="font-bold text-lg text-white mb-4">گیلاس</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/about-us"
                  className="hover:text-white transition-colors"
                >
                  درباره گیلاس
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service"
                  className="hover:text-white transition-colors"
                >
                  شرایط خدمات
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-white transition-colors"
                >
                  سیاست حفظ حریم خصوصی
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-center">
            <h3 className="font-bold text-lg text-white mb-4">پشتیبانی</h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/contact-us"
                  className="hover:text-white transition-colors"
                >
                  تماس با ما
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-white transition-colors"
                >
                  سوالات متداول
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-center">
            <h3 className="font-bold text-lg text-white mb-4">
              ما را دنبال کنید
            </h3>
            <a
              href="https://instagram.com/your_account"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              aria-label="اینستاگرام گیلاس"
            >
              <Instagram className="w-6 h-6" />
              <span>اینستاگرام گیلاس</span>
            </a>
          </div>
        </div>

        {/* ===== شروع تغییر اصلی: اصلاح کامنت‌ها ===== */}
        <div className="flex justify-center items-center pt-8 pb-4">
          <a
            referrerPolicy="origin"
            target="_blank"
            href="https://trustseal.enamad.ir/?id=633493&Code=Q8rA0dC21Bf7bNCBh112AaC7PqEOolnb"
          >
            <Image
              referrerPolicy="origin"
              src="https://trustseal.enamad.ir/logo.aspx?id=633493&Code=Q8rA0dC21Bf7bNCBh112AaC7PqEOolnb"
              alt="اینماد"
              width={120}
              height={120}
              className="cursor-pointer"
              id="Q8rA0dC21Bf7bNCBh112AaC7PqEOolnb"
              unoptimized // <--- این خط را اضافه کنید
            />
          </a>
        </div>
        {/* ===== پایان تغییر اصلی ===== */}

        <div className="text-center py-6 border-t border-gray-700">
          <p className="text-sm text-gray-500">
            همه‌ حقوق برای «گیلاس» است. ©{" "}
            {new Date().getFullYear() - 621 > 1403
              ? new Date().getFullYear() - 621
              : 1403}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
