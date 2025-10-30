// مسیر: src/app/checkout/[orderId]/page.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
// useRouter از اینجا حذف شد چون استفاده نمی‌شد
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import Image from "next/image";
import {
    Loader2,
    ShieldCheck,
    Tag,
    Plus,
    Equal,
    Store,
    Truck,
} from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { provinces, City } from "@/lib/locations";

// اینترفیس‌ها و تعاریف دیگر بدون تغییر
interface OrderDetails {
    id: string;
    status: string;
    paymentStatus: string;
    quantityOrdered: number;
    basePrice: number;
    vatAmount: number;
    totalAmountPaid: number;
    surpriseBag: {
        name: string;
        imageUrls: string[];
        unitType: "COUNT" | "KILOGRAM" | "METER";
        store: {
            name: string;
        };
    };
}

const unitLabels = {
    COUNT: "عدد",
    KILOGRAM: "کیلوگرم",
    METER: "متر",
};

const shippingSchema = z.object({
    province: z.string().min(1, "انتخاب استان الزامی است."),
    city: z.string().min(1, "انتخاب شهر الزامی است."),
    address: z.string().min(10, "آدرس کامل باید حداقل ۱۰ کاراکتر باشد.").max(200, "آدرس بیش از حد طولانی است."),
    postalCode: z.string().length(10, "کد پستی باید ۱۰ رقم باشد.").regex(/^\d{10}$/, "کد پستی فقط شامل عدد است."),
    recipientMobile: z.string().regex(/^09\d{9}$/, "فرمت شماره موبایل صحیح نیست (مثال: 09123456789)."),
});

type ShippingFormValues = z.infer<typeof shippingSchema>;

export default function CheckoutPage() {
    const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const params = useParams();
    // 'router' از اینجا حذف شد
    const [wantsShipping, setWantsShipping] = useState(false);
    const [cities, setCities] = useState<City[]>([]);
    // 'formErrors' و 'setFormErrors' از اینجا حذف شدند

    const orderId = Array.isArray(params.orderId)
        ? params.orderId[0]
        : params.orderId;

    const form = useForm<ShippingFormValues>({
        resolver: zodResolver(shippingSchema),
        mode: "onTouched",
    });

    const watchedProvince = form.watch("province");

    useEffect(() => {
        if (watchedProvince) {
            const selectedProvince = provinces.find((p) => p.name === watchedProvince);
            setCities(selectedProvince ? selectedProvince.cities : []);
            form.setValue("city", "");
        }
    }, [watchedProvince, form]);

    const fetchOrderDetails = useCallback(async () => {
        if (!orderId) return;
        setIsLoading(true);
        try {
            const response = await fetch(`/api/orders/${orderId}`);
            if (!response.ok) throw new Error("سفارش یافت نشد یا منقضی شده است.");
            const data = await response.json();
            const formattedData: OrderDetails = {
                ...data,
                basePrice: Number(data.basePrice),
                vatAmount: Number(data.vatAmount),
                totalAmountPaid: Number(data.totalAmountPaid),
                quantityOrdered: Number(data.quantityOrdered),
            };
            if (formattedData.paymentStatus !== "PENDING") toast.error("این سفارش قبلاً پردازش شده است.");
            setOrderDetails(formattedData);
        } catch (error) {
            toast.error((error as Error).message);
        } finally {
            setIsLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        fetchOrderDetails();
    }, [fetchOrderDetails]);

    async function handlePaymentRequest(values?: ShippingFormValues) {
        setIsProcessing(true);
        try {
            const response = await fetch("/api/payment/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId,
                    shippingDetails: wantsShipping ? { shippingMethod: "TIPAX", ...values } : null,
                }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            if (data.paymentUrl) window.location.href = data.paymentUrl;
        } catch (error) {
            toast.error((error as Error).message);
            setIsProcessing(false);
        }
    }

    const onSubmit = (values: ShippingFormValues) => {
        handlePaymentRequest(values);
    };

    const onFinalSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        if (wantsShipping) {
            form.handleSubmit(onSubmit)();
        } else {
            handlePaymentRequest();
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen" dir="rtl">
                <Loader2 className="animate-spin h-8 w-8 text-gray-500" />
                <span className="mr-2">در حال بارگذاری اطلاعات سفارش...</span>
            </div>
        );
    }

    if (!orderDetails) {
        return (
            <div className="flex flex-col justify-center items-center h-screen" dir="rtl">
                <p>سفارش یافت نشد.</p>
                <Link href="/dashboard" className="text-blue-500 hover:underline mt-4">
                    بازگشت به داشبورد
                </Link>
            </div>
        );
    }

    const imageUrl = orderDetails.surpriseBag.imageUrls[0] || "/placeholder.png";

    return (
        <div dir="rtl" className="bg-gray-50 min-h-screen flex justify-center items-center p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-800">تکمیل پرداخت</h1>
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                    <div className="flex items-center space-x-4 space-x-reverse">
                        <div className="w-16 h-16 relative">
                            <Image src={imageUrl} alt={orderDetails.surpriseBag.name} layout="fill" objectFit="cover" className="rounded-lg border" priority />
                        </div>
                        <div className="flex-1">
                            <h2 className="font-bold text-lg text-gray-900">{orderDetails.surpriseBag.name}</h2>
                            <p className="text-sm text-gray-500">مقدار: {orderDetails.quantityOrdered} {unitLabels[orderDetails.surpriseBag.unitType]}</p>
                            <div className="flex items-center text-sm text-gray-600 mt-1">
                                <Store className="ml-2 h-4 w-4" />
                                <span>{orderDetails.surpriseBag.store.name}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="border-t border-b border-gray-200 py-4 space-y-3">
                    <div className="flex justify-between items-center text-gray-700">
                        <span className="flex items-center gap-2"><Tag className="text-gray-400" size={16} />مبلغ سفارش</span>
                        <span className="font-medium">{orderDetails.basePrice.toLocaleString("fa-IR")} تومان</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-700">
                        <span className="flex items-center gap-2"><Plus className="text-gray-400" size={16} />کارمزد (۵٪)</span>
                        <span className="font-medium">{orderDetails.vatAmount.toLocaleString("fa-IR")} تومان</span>
                    </div>
                    <div className="flex justify-between items-center text-xl font-bold text-gray-900 pt-3 border-t border-dashed">
                        <span className="flex items-center gap-2"><Equal className="text-gray-400" size={16} />مبلغ کل</span>
                        <span>{orderDetails.totalAmountPaid.toLocaleString("fa-IR")} تومان</span>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <Label htmlFor="shipping-switch" className="flex flex-col gap-1">
                            <span className="font-bold flex items-center gap-2"><Truck size={18} /> ارسال محصول به آدرس (تیپاکس)</span>
                            <span className="text-xs text-muted-foreground">هزینه ارسال به صورت پس‌کرایه دریافت می‌شود.</span>
                        </Label>
                        <Switch id="shipping-switch" checked={wantsShipping} onCheckedChange={setWantsShipping} />
                    </div>
                    {wantsShipping && (
                        <div className="p-4 border rounded-lg space-y-4 animate-in fade-in-0">
                            <Form {...form}>
                                <form className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <FormField control={form.control} name="province" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>استان</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder="انتخاب کنید" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {provinces.map((p) => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="city" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>شهر</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value} disabled={!watchedProvince}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder="انتخاب کنید" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {cities.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    </div>
                                    <FormField control={form.control} name="address" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>آدرس کامل</FormLabel>
                                            <FormControl><Textarea placeholder="خیابان، کوچه، پلاک، واحد..." {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <FormField control={form.control} name="postalCode" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>کد پستی (۱۰ رقم)</FormLabel>
                                                <FormControl><Input maxLength={10} {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="recipientMobile" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>موبایل گیرنده</FormLabel>
                                                <FormControl><Input placeholder="09123456789" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    </div>
                                </form>
                            </Form>
                        </div>
                    )}
                </div>
                <Button onClick={onFinalSubmit} disabled={isProcessing || orderDetails.paymentStatus !== "PENDING"} className="w-full h-auto text-lg py-3" size="lg">
                    {isProcessing ? <Loader2 className="animate-spin" /> : <ShieldCheck size={22} />}
                    <span className="mr-2">پرداخت نهایی</span>
                </Button>
                <p className="text-center text-xs text-gray-500">شما به درگاه پرداخت امن منتقل خواهید شد.</p>
            </div>
        </div>
    );
}