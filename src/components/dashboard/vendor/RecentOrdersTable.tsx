"use client";

import { useState, Fragment } from "react";
import {
    Loader2,
    ChevronDown,
    ChevronUp,
    ClipboardList,
    ChevronLeft,
    ChevronRight,
    Truck, // آیکون برای ارسال
} from "lucide-react";
import OrderDetailsRow from "@/components/dashboard/OrderDetailsRow";
import type { OrderStatus, PaymentStatus, UnitType, ShippingMethod } from "@prisma/client";
import { Button } from "@/components/ui/button";

// اینترفیس کامل Order با تمام فیلدهای مورد نیاز
interface UserInfo {
    name: string | null;
    email: string | null;
}
interface SurpriseBagInfo {
    id: string;
    name: string;
    unitType: UnitType;
    store: { id: string; name: string };
}
interface Order {
    id: string;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    quantityOrdered: number;
    totalAmountPaid: number | null;
    user: UserInfo;
    surpriseBag: SurpriseBagInfo;
    createdAt: string;
    updatedAt: string;
    transactionId?: string | null;
    // فیلدهای ارسال
    shippingMethod?: ShippingMethod | null;
    province?: string | null;
    city?: string | null;
    address?: string | null;
    postalCode?: string | null;
    recipientMobile?: string | null;
}

const unitLabels: Record<UnitType, string> = {
    COUNT: "عدد",
    KILOGRAM: "کیلوگرم",
    METER: "متر",
};

// کامپوننت‌های Badge (بدون تغییر)
const StatusBadge = ({ status }: { status: OrderStatus }) => {
    const statusMap: Record<OrderStatus, { text: string; className: string }> = {
        RESERVED: { text: "رزرو شده", className: "bg-yellow-200 text-yellow-800" },
        COLLECTED: { text: "تحویل شده", className: "bg-green-200 text-green-800" },
        CANCELLED: { text: "لغو شده", className: "bg-red-200 text-red-800" },
    };
    const { text, className } = statusMap[status] || {
        text: "نامشخص",
        className: "bg-gray-100 text-gray-800",
    };
    return (
        <span
            className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${className}`}
        >
      {text}
    </span>
    );
};

const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
    const statusMap: Record<PaymentStatus, { text: string; className: string }> =
        {
            PAID: { text: "پرداخت موفق", className: "bg-green-200 text-green-800" },
            PENDING: {
                text: "در انتظار",
                className: "bg-gray-200 text-gray-800",
            },
            FAILED: { text: "ناموفق", className: "bg-red-200 text-red-800" },
        };
    const { text, className } = statusMap[status] || {
        text: "نامشخص",
        className: "bg-gray-200 text-gray-800",
    };
    return (
        <span
            className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${className}`}
        >
      {text}
    </span>
    );
};


export default function RecentOrdersTable({
                                              orders,
                                              onUpdateStatus,
                                              isLoading,
                                              currentPage,
                                              totalPages,
                                              onPageChange,
                                          }: {
    orders: Order[];
    onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
    isLoading: boolean;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}) {
    const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

    const handleUpdate = async (orderId: string, status: OrderStatus) => {
        setUpdatingOrderId(orderId);
        await onUpdateStatus(orderId, status);
        setUpdatingOrderId(null);
    };

    const toggleDetails = (orderId: string) => {
        setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
    };

    const renderContent = () => {
        if (isLoading)
            return (
                <div className="text-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                </div>
            );
        if (orders.length === 0)
            return (
                <p className="text-center py-10 text-muted-foreground">
                    هنوز سفارشی برای نمایش وجود ندارد.
                </p>
            );

        return (
            <div className="divide-y divide-white/10">
                {orders.map((order) => (
                    <Fragment key={order.id}>
                        <div className="p-4 hover:bg-white/10 transition-colors">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold truncate text-sm text-foreground">{order.user.name || order.user.email}</p>
                                    <p className="text-xs text-muted-foreground truncate">{order.surpriseBag.name}</p>
                                    <div className="text-xs text-muted-foreground mt-2 space-y-1">
                                        <p>مقدار: <span className="font-semibold text-foreground">{order.quantityOrdered} {unitLabels[order.surpriseBag.unitType]}</span></p>
                                        <p>مبلغ کل: <span className="font-semibold text-foreground">{(order.totalAmountPaid || 0).toLocaleString("fa-IR")} تومان</span></p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                                    {/* ===== شروع اصلاحیه اول ===== */}
                                    {order.shippingMethod === "TIPAX" && (
                                        <div title="سفارش ارسالی (تیپاکس)">
                                            <Truck className="h-5 w-5 text-primary" />
                                        </div>
                                    )}
                                    {/* ===== پایان اصلاحیه اول ===== */}
                                    <StatusBadge status={order.status} />
                                    <PaymentStatusBadge status={order.paymentStatus} />
                                </div>
                            </div>
                            <div className="mt-3 flex justify-between items-center">
                                {order.status === "RESERVED" && order.paymentStatus === "PAID" && (
                                    <Button size="sm" onClick={() => handleUpdate(order.id, "COLLECTED")} disabled={updatingOrderId === order.id}>
                                        {updatingOrderId === order.id ? <Loader2 className="animate-spin" size={16} /> : "تایید تحویل"}
                                    </Button>
                                )}
                                <div /> {/* Placeholder for alignment */}
                                <button onClick={() => toggleDetails(order.id)} className="text-muted-foreground p-1 rounded-full hover:bg-white/20">
                                    {expandedOrderId === order.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </button>
                            </div>
                        </div>
                        {expandedOrderId === order.id && (
                            <div className="bg-black/10 dark:bg-white/5 p-0">
                                <OrderDetailsRow order={order} userType="vendor" />
                            </div>
                        )}
                    </Fragment>
                ))}
            </div>
        );
    };

    return (
        <div className="bg-background/80 backdrop-blur-lg border border-border p-4 sm:p-6 rounded-2xl shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-foreground flex items-center gap-2">
                <ClipboardList className="text-yellow-400" />
                آخرین سفارش‌ها
            </h2>

            <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-white/5">
                    <tr>
                        <th className="px-4 py-3 text-right text-xs font-bold text-muted-foreground uppercase">مشتری</th>
                        <th className="px-4 py-3 text-right text-xs font-bold text-muted-foreground uppercase">محصول</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">مقدار</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">مبلغ کل</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">نوع تحویل</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">وضعیت سفارش</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">وضعیت پرداخت</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">عملیات</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">جزئیات</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                    {isLoading ? (
                        <tr><td colSpan={9} className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></td></tr>
                    ) : orders.length === 0 ? (
                        <tr><td colSpan={9} className="text-center py-10 text-muted-foreground">هنوز سفارشی برای نمایش وجود ندارد.</td></tr>
                    ) : (
                        orders.map((order) => (
                            <Fragment key={order.id}>
                                <tr className="hover:bg-white/10 transition-colors">
                                    <td className="px-4 py-4 whitespace-nowrap text-foreground">{order.user.name || order.user.email}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-foreground">{order.surpriseBag.name}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center font-mono">{order.quantityOrdered} {unitLabels[order.surpriseBag.unitType]}</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center font-mono">{(order.totalAmountPaid || 0).toLocaleString("fa-IR")} ت</td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center">
                                        {/* ===== شروع اصلاحیه دوم ===== */}
                                        {order.shippingMethod === "TIPAX" ? (
                                            <div className="flex justify-center" title="سفارش ارسالی (تیپاکس)">
                                                <Truck className="h-5 w-5 text-primary" />
                                            </div>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">حضوری</span>
                                        )}
                                        {/* ===== پایان اصلاحیه دوم ===== */}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center"><StatusBadge status={order.status} /></td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center"><PaymentStatusBadge status={order.paymentStatus} /></td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-center">
                                        {order.status === "RESERVED" && order.paymentStatus === "PAID" && (
                                            <Button size="sm" onClick={() => handleUpdate(order.id, "COLLECTED")} disabled={updatingOrderId === order.id}>
                                                {updatingOrderId === order.id ? <Loader2 className="animate-spin" size={16} /> : "تایید تحویل"}
                                            </Button>
                                        )}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-center">
                                        <button onClick={() => toggleDetails(order.id)} className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-white/20">
                                            {expandedOrderId === order.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                    </td>
                                </tr>
                                {expandedOrderId === order.id && (
                                    <tr className="bg-black/10 dark:bg-white/5">
                                        <td colSpan={9} className="p-0">
                                            <OrderDetailsRow order={order} userType="vendor" />
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            <div className="md:hidden mt-4">{renderContent()}</div>

            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10">
                    <Button variant="outline" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1 || isLoading}>
                        <ChevronRight className="h-4 w-4" /><span className="mr-2">قبلی</span>
                    </Button>
                    <span className="text-sm text-muted-foreground">صفحه {currentPage} از {totalPages}</span>
                    <Button variant="outline" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages || isLoading}>
                        <span className="ml-2">بعدی</span><ChevronLeft className="h-4 w-4" />
                    </Button>
                </div>
            )}
        </div>
    );
}