// مسیر: src/app/api/payment/verify/route.ts

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const authority = body.authority as string;
    const status = body.status as string;

    if (!authority || !status) {
      return NextResponse.json(
        { error: "اطلاعات بازگشتی از درگاه نامعتبر است." },
        { status: 400 }
      );
    }

    if (status !== "OK") {
      await prisma.order.updateMany({
        where: { transactionId: authority },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json(
        { error: "پرداخت توسط کاربر لغو شد." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: { transactionId: authority },
    });

    if (!order || !order.totalAmountPaid) {
      return NextResponse.json(
        { error: "سفارش یافت نشد یا مبلغ آن نامعتبر است." },
        { status: 404 }
      );
    }

    const amountInRials = Math.round(Number(order.totalAmountPaid) * 10);
    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    if (!merchantId) {
      return NextResponse.json(
        { error: "پیکربندی درگاه پرداخت ناقص است." },
        { status: 500 }
      );
    }

    // ===== شروع کد دیباگ =====
    console.log(`\n--- [PAYMENT VERIFY] ---`);
    console.log(`Authority: ${authority}`);
    console.log(`Amount Sent for Verification: ${amountInRials}`);
    console.log(`------------------------\n`);
    // ===== پایان کد دیباگ =====

    const isSandbox = process.env.ZARINPAL_SANDBOX === "true";
    const zarinpalVerifyUrl = isSandbox
      ? "https://sandbox.zarinpal.com/pg/v4/payment/verify.json"
      : "https://api.zarinpal.com/pg/v4/payment/verify.json";

    const zarinpalResponse = await fetch(zarinpalVerifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        authority,
        amount: amountInRials,
        merchant_id: merchantId,
      }),
    });

    const zarinpalData = await zarinpalResponse.json();

    if (
      zarinpalData.data &&
      (zarinpalData.data.code === 100 || zarinpalData.data.code === 101)
    ) {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          transactionId: zarinpalData.data.ref_id.toString(),
        },
      });

      try {
        await fetch("http://localhost:3001/broadcast-update", {
          method: "POST",
        });
      } catch (wsError) {
        console.error(
          "Could not broadcast update to WebSocket server:",
          wsError
        );
      }

      return NextResponse.json({
        message: "پرداخت شما با موفقیت تایید شد!",
        refId: zarinpalData.data.ref_id,
      });
    } else {
      console.error("Zarinpal Verify Error:", zarinpalData.errors);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      const errorMessage =
        zarinpalData.errors?.message || "تایید پرداخت با خطا مواجه شد.";
      return NextResponse.json(
        { error: errorMessage, details: zarinpalData.errors },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("PAYMENT_VERIFY_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
