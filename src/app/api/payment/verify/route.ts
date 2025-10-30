// مسیر: src/app/api/payment/verify/route.ts

import { prisma } from "@/lib/prisma";
import { sendSms } from "@/lib/sms";
import { NextResponse } from "next/server";
import { inspect } from "util";
import { Order, User, SurpriseBag, Store } from "@prisma/client";
import { publishNotification } from "@/lib/ably"; // ✅ ایمپورت تابع جدید Ably

// تعریف تایپ‌های دقیق‌تر برای داده‌ها
type OrderWithDetails = Order & {
  user: Pick<User, "name" | "mobileNumber">;
  surpriseBag: SurpriseBag & {
    store: Store & {
      owner: Pick<User, "mobileNumber">;
    };
  };
};

// شناسه‌های الگوهای پیامکی (بدون تغییر)
const bodyIdBuyerSuccess = Number(process.env.MELIPAYAMAK_BODY_ID_BUYER_SUCCESS);
const bodyIdBuyerFail = Number(process.env.MELIPAYAMAK_BODY_ID_BUYER_FAIL);
const bodyIdVendorNotif = Number(process.env.MELIPAYAMAK_BODY_ID_VENDOR_NOTIF);

// تابع برای لاگ‌گیری بهتر (بدون تغییر)
function log(level: "INFO" | "ERROR" | "WARN", message: string, data?: unknown) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [PAYMENT_VERIFY] [${level}] - ${message}`);
  if (data) {
    console.log(inspect(data, { depth: null, colors: true }));
  }
}

// تابع ارسال نوتیفیکیشن پیامکی (بخش fetch به سرور سوکت حذف شده است)
async function sendSmsNotifications(order: OrderWithDetails, refId: string) {
  try {
    log("INFO", "Starting SMS notification process...");
    const productName = order.surpriseBag.name;
    const vendorPhone = order.surpriseBag.store.owner.mobileNumber;
    const buyerPhone = order.user.mobileNumber;

    if (buyerPhone && bodyIdBuyerSuccess) {
      log("INFO", `Sending SUCCESS SMS to buyer: ${buyerPhone}`);
      await sendSms(buyerPhone, bodyIdBuyerSuccess, [productName, refId]);
    }

    // تاخیر کوتاه برای جلوگیری از ارسال همزمان و فشرده به سرویس پیامک
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (vendorPhone && bodyIdVendorNotif) {
      log("INFO", `Sending NOTIFICATION SMS to vendor: ${vendorPhone}`);
      const orderQuantityString = order.quantityOrdered.toString();
      await sendSms(vendorPhone, bodyIdVendorNotif, [orderQuantityString, productName]);
    }
    
    log("INFO", "SMS notifications dispatched successfully.");
  } catch (error) {
    log("ERROR", "SMS notification process failed.", error);
  }
}

export async function POST(req: Request) {
  log("INFO", "Received a new verification request.");
  try {
    const body = await req.json();
    log("INFO", "Parsed request body.", body);

    const { authority, status } = body;
    if (!authority || !status) {
      log("ERROR", "Invalid or missing authority/status.", body);
      return NextResponse.json({ error: "اطلاعات بازگشتی نامعتبر است." }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: { transactionId: authority },
      include: {
        user: { select: { name: true, mobileNumber: true } },
        surpriseBag: {
          include: {
            store: { include: { owner: { select: { mobileNumber: true } } } },
          },
        },
      },
    });

    if (!order) {
      log("ERROR", `Order not found for authority: ${authority}`);
      return NextResponse.json({ error: "سفارش یافت نشد." }, { status: 404 });
    }
    log("INFO", `Order found: ${order.id}`);

    const buyerPhone = order.user.mobileNumber;
    
    if (status !== "OK") {
      log("WARN", `Payment was not successful (Status: ${status}). Updating order to FAILED.`);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      if (buyerPhone && bodyIdBuyerFail) {
        const buyerName = order.user.name || "کاربر گرامی";
        await sendSms(buyerPhone, bodyIdBuyerFail, [buyerName]);
      }
      return NextResponse.json({ error: "پرداخت توسط کاربر لغو شد." }, { status: 400 });
    }

    const amountInRials = Math.round(Number(order.totalAmountPaid || 0) * 10);
    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    const zarinpalResponse = await fetch(
      "https://api.zarinpal.com/pg/v4/payment/verify.json",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ authority, amount: amountInRials, merchant_id: merchantId }),
      }
    );

    const zarinpalData = await zarinpalResponse.json();
    log("INFO", "Zarinpal verification response received.", zarinpalData);

    if (zarinpalData.data && (zarinpalData.data.code === 100 || zarinpalData.data.code === 101)) {
      log("INFO", `Zarinpal verification successful. Code: ${zarinpalData.data.code}. Updating database...`);
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          transactionId: zarinpalData.data.ref_id.toString(),
        },
      });
      log("INFO", `Database updated for order ${order.id}. Now dispatching notifications.`);

      // ارسال نوتیفیکیشن‌ها (پیامک و وب‌سوکت)
      sendSmsNotifications(order as OrderWithDetails, zarinpalData.data.ref_id.toString());
      
      // ✅ ارسال نوتیفیکیشن لحظه‌ای از طریق Ably
      await publishNotification("new-order", {
          message: `یک سفارش جدید برای فروشگاه شما ثبت شد!`,
          storeId: order.surpriseBag.store.id,
      });

      log("INFO", "Sending success response to client.");
      return NextResponse.json({
        message: "پرداخت شما با موفقیت تایید شد!",
        refId: zarinpalData.data.ref_id,
      });
    } else {
      log("ERROR", "Zarinpal verification failed.", zarinpalData.errors);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      if (buyerPhone && bodyIdBuyerFail) {
        const buyerName = order.user.name || "کاربر گرامی";
        await sendSms(buyerPhone, bodyIdBuyerFail, [buyerName]);
      }
      const errorMessage = zarinpalData.errors?.message || "تایید پرداخت با خطا مواجه شد.";
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
  } catch (error) {
    log("ERROR", "A critical error occurred in the verify API.", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}