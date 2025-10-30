// مسیر: src/components/dashboard/OrderDetailsRow.tsx

import Link from "next/link";
import {
    Package,
    Hash,
    User,
    Calendar,
    Clock,
    Home,
    Mailbox,
    Phone,
    Truck,
    MapPin, // <-- این آیکون اضافه شد
} from "lucide-react";

// اینترفیس Order حالا شامل تمام فیلدهای لازم، از جمله فیلدهای ارسال است.
interface Order {
    id: string;
    paymentStatus: string;
    transactionId?: string | null;
    createdAt: string;
    updatedAt: string;
    surpriseBag: {
        id: string;
        name: string;
        store: { id: string; name: string };
    };
    user?: {
        name: string | null;
    };
    // فیلدهای جدید برای ارسال
    shippingMethod?: string | null;
    province?: string | null;
    city?: string | null;
    address?: string | null;
    postalCode?: string | null;
    recipientMobile?: string | null;
}

// کامپوننت کمکی برای نمایش هر ردیف از جزئیات
const DetailItem = ({
                        icon,
                        label,
                        value,
                        className,
                    }: {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    className?: string; // برای کنترل عرض ستون‌ها در گرید
}) => (
    <div className={`flex items-start ${className}`}>
        <div className="flex-shrink-0 mt-1 text-gray-500">{icon}</div>
        <div className="mr-3">
            <p className="text-xs text-gray-500">{label}</p>
            <div className="text-sm font-semibold text-gray-800 break-words">
                {value}
            </div>
        </div>
    </div>
);

export default function OrderDetailsRow({
                                            order,
                                            userType,
                                        }: {
    order: Order;
    userType: "vendor" | "customer";
}) {
    const formatFullDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString("fa-IR", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // یک متغیر برای بررسی آسان وجود اطلاعات ارسال
    const hasShippingInfo = !!order.shippingMethod;

    return (
        <div className="px-6 py-4">
            {/* بخش اول: اطلاعات کلی سفارش */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
                <DetailItem
                    icon={<Hash size={16} />}
                    label="شماره پیگیری پرداخت"
                    value={
                        order.paymentStatus === "PAID" && order.transactionId ? (
                            <span className="font-mono bg-green-100 text-green-800 px-2 py-1 rounded">
                {order.transactionId}
              </span>
                        ) : (
                            <span className="text-gray-400">پرداخت نشده</span>
                        )
                    }
                />
                <DetailItem
                    icon={<Package size={16} />}
                    label="صفحه اختصاصی محصول"
                    value={
                        <Link
                            href={`/products/${order.surpriseBag.id}`}
                            className="text-blue-600 hover:underline"
                        >
                            مشاهده جزئیات محصول
                        </Link>
                    }
                />
                {userType === "vendor" && (
                    <DetailItem
                        icon={<User size={16} />}
                        label="نام خریدار"
                        value={<p>{order.user?.name || "کاربر مهمان"}</p>}
                    />
                )}
                {userType === "customer" && (
                    <DetailItem
                        icon={<User size={16} />}
                        label="نام فروشگاه"
                        value={<p>{order.surpriseBag.store.name}</p>}
                    />
                )}
                <DetailItem
                    icon={<Calendar size={16} />}
                    label="زمان ثبت سفارش"
                    value={<p>{formatFullDateTime(order.createdAt)}</p>}
                />
                <DetailItem
                    icon={<Clock size={16} />}
                    label="آخرین به‌روزرسانی وضعیت"
                    value={<p>{formatFullDateTime(order.updatedAt)}</p>}
                />
            </div>

            {/* بخش دوم: اطلاعات ارسال (فقط در صورت وجود) */}
            {hasShippingInfo && (
                <div className="mt-4 pt-4 border-t border-dashed">
                    <h4 className="text-md font-bold text-gray-700 mb-3 flex items-center">
                        <Truck size={18} className="ml-2 text-primary" />
                        اطلاعات ارسال (تیپاکس)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
                        <DetailItem
                            icon={<MapPin size={16} />}
                            label="استان و شهر"
                            value={`${order.province} - ${order.city}`}
                        />
                        <DetailItem
                            icon={<Phone size={16} />}
                            label="موبایل گیرنده"
                            value={<span dir="ltr">{order.recipientMobile}</span>}
                        />
                        <DetailItem
                            icon={<Mailbox size={16} />}
                            label="کد پستی"
                            value={<span dir="ltr">{order.postalCode}</span>}
                        />
                        <DetailItem
                            icon={<Home size={16} />}
                            label="آدرس کامل"
                            value={order.address}
                            className="sm:col-span-2 lg:col-span-3" // این آیتم در صفحات بزرگتر، فضای بیشتری اشغال می‌کند
                        />
                    </div>
                </div>
            )}
        </div>
    );
}