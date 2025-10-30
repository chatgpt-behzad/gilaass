// مسیر: src/app/api/payment/request/route.ts

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ShippingMethod } from "@prisma/client"; // Enum را از پریزما ایمپورت می‌کنیم

// Schema برای اعتبارسنجی کل بدنه درخواست
const requestBodySchema = z.object({
    orderId: z.string().min(1, "شناسه سفارش الزامی است."),
    shippingDetails: z
        .object({
            shippingMethod: z.nativeEnum(ShippingMethod), // استفاده از Enum
            province: z.string().min(1, "استان الزامی است."),
            city: z.string().min(1, "شهر الزامی است."),
            address: z.string().min(10, "آدرس کامل الزامی است."),
            postalCode: z.string().length(10, "کد پستی باید ۱۰ رقم باشد."),
            recipientMobile: z
                .string()
                .regex(/^09\d{9}$/, "فرمت شماره موبایل صحیح نیست."),
        })
        .nullable(), // اجازه می‌دهیم که این آبجکت null باشد (برای تحویل حضوری)
});

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();

        // 1. اعتبارسنجی کل بدنه درخواست
        const validation = requestBodySchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.errors[0].message },
                { status: 400 }
            );
        }

        const { orderId, shippingDetails } = validation.data;

        // 2. پیدا کردن سفارش و اطمینان از اینکه متعلق به کاربر است و وضعیت درستی دارد
        const order = await prisma.order.findUnique({
            where: { id: orderId, userId: session.user.id },
        });

        if (!order || !order.totalAmountPaid || order.paymentStatus !== "PENDING") {
            return NextResponse.json(
                { error: "سفارش برای پرداخت معتبر نیست" },
                { status: 400 }
            );
        }

        // 3. اگر اطلاعات ارسال وجود داشت، سفارش را در دیتابیس آپدیت می‌کنیم
        if (shippingDetails) {
            await prisma.order.update({
                where: { id: orderId },
                data: {
                    shippingMethod: shippingDetails.shippingMethod,
                    province: shippingDetails.province,
                    city: shippingDetails.city,
                    address: shippingDetails.address,
                    postalCode: shippingDetails.postalCode,
                    recipientMobile: shippingDetails.recipientMobile,
                },
            });
        }

        // 4. ادامه فرآیند پرداخت با زرین‌پال (این بخش بدون تغییر است)
        const merchantId = process.env.ZARINPAL_MERCHANT_ID;
        if (!merchantId) {
            return NextResponse.json(
                { error: "پیکربندی درگاه پرداخت ناقص است." },
                { status: 500 }
            );
        }

        const amountInRials = Math.round(Number(order.totalAmountPaid) * 10); // تبدیل تومان به ریال
        const isSandbox = process.env.ZARINPAL_SANDBOX === "true";
        const zarinpalRequestUrl = isSandbox
            ? "https://sandbox.zarinpal.com/pg/v4/payment/request.json"
            : "https://api.zarinpal.com/pg/v4/payment/request.json";
        const description = `سفارش شماره: ${order.id}`;
        const callback_url = `${process.env.NEXT_PUBLIC_BASE_URL}/payment/verify`;

        const zarinpalResponse = await fetch(zarinpalRequestUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({
                merchant_id: merchantId,
                amount: amountInRials,
                description,
                callback_url,
            }),
        });

        const zarinpalData = await zarinpalResponse.json();

        if (zarinpalData.errors && Object.keys(zarinpalData.errors).length > 0) {
            console.error("Zarinpal Request Error:", zarinpalData.errors);
            return NextResponse.json(
                {
                    error: `خطا از درگاه پرداخت: ${
                        zarinpalData.errors.message || "خطای نامشخص"
                    }`,
                },
                { status: 502 } // Bad Gateway
            );
        }

        if (zarinpalData.data?.code === 100) {
            // ذخیره `authority` به عنوان `transactionId` برای پیگیری در مرحله `verify`
            await prisma.order.update({
                where: { id: orderId },
                data: { transactionId: zarinpalData.data.authority },
            });

            const paymentUrl =
                (isSandbox
                    ? "https://sandbox.zarinpal.com/pg/StartPay/"
                    : "https://www.zarinpal.com/pg/StartPay/") +
                zarinpalData.data.authority;
            return NextResponse.json({ paymentUrl });
        }

        return NextResponse.json(
            { error: "پاسخ نامعتبر از درگاه پرداخت" },
            { status: 500 }
        );
    } catch (error) {
        console.error("PAYMENT_REQUEST_ERROR", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}