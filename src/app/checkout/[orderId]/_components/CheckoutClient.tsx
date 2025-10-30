"use client";

import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { Loader2, ShieldCheck } from "lucide-react";

interface SerializedOrder {
  id: string;
  surpriseBagName: string;
  storeName: string;
  basePrice: string;
}

interface CheckoutClientProps {
  order: SerializedOrder;
}

const VAT_RATE = 0.05; // 5%

export function CheckoutClient({ order }: CheckoutClientProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  // محاسبات فقط برای نمایش به کاربر در UI انجام می‌شود
  const { basePrice, vatAmount, totalAmount } = useMemo(() => {
    const base = Number(order.basePrice);
    const vat = base * VAT_RATE;
    const total = base + vat;
    return { basePrice: base, vatAmount: vat, totalAmount: total };
  }, [order.basePrice]);

  const handlePaymentRequest = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch("/api/payment/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });

      const data = await response.json();

      if (response.ok && data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        throw new Error(data.error || "خطا در ایجاد لینک پرداخت.");
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number) => price.toLocaleString("fa-IR");

  return (
    <div
      dir="rtl"
      className="bg-gray-50 min-h-screen flex justify-center items-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
          تکمیل پرداخت
        </h1>
        <div className="space-y-4 text-gray-700">
          <div className="flex justify-between">
            <span className="font-semibold">محصول:</span>
            <span>{order.surpriseBagName}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">فروشگاه:</span>
            <span>{order.storeName}</span>
          </div>
          <hr className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>قیمت بسته:</span>
              <span>{formatPrice(basePrice)} تومان</span>
            </div>
            <div className="flex justify-between">
              <span>مالیات (۵٪):</span>
              <span>{formatPrice(vatAmount)} تومان</span>
            </div>
          </div>
          <hr className="my-4" />
          <div className="flex justify-between text-xl font-bold text-green-600">
            <span>مبلغ نهایی قابل پرداخت:</span>
            <span>{formatPrice(totalAmount)} تومان</span>
          </div>
        </div>
        <div className="mt-8">
          <button
            onClick={handlePaymentRequest}
            disabled={isProcessing}
            className="w-full flex justify-center items-center gap-2 bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
          >
            {isProcessing ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <ShieldCheck size={20} />
                پرداخت نهایی
              </>
            )}
          </button>
        </div>
        <p className="text-center text-xs text-gray-500 mt-4">
          شما به درگاه پرداخت امن زرین‌پال منتقل خواهید شد.
        </p>
      </div>
    </div>
  );
}
