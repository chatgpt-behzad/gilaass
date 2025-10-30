// مسیر: src/app/finance/payouts/page.tsx

"use client";

import * as React from "react";
import { useState, useEffect, FormEvent } from "react";
import toast from "react-hot-toast";
import { Loader2, RefreshCw } from "lucide-react";
import moment from "jalali-moment";

interface Payout {
  storeId: string;
  storeName: string;
  bankIban: string | null;
  pendingAmount: number;
}

interface SettleDetails {
  storeId: string;
  amount: number;
  referenceNumber: string;
  payoutDate: string; // ISO string
}

interface SettleModalProps {
  payout: Payout;
  onClose: () => void;
  onSettle: (details: SettleDetails) => Promise<void>;
}

function SettleModal({ payout, onClose, onSettle }: SettleModalProps) {
  const [referenceNumber, setReferenceNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [year, setYear] = useState(parseInt(moment().format("jYYYY")));
  const [month, setMonth] = useState(parseInt(moment().format("jM")));
  const [day, setDay] = useState(parseInt(moment().format("jD")));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const shamsiDateString = `${year}/${month}/${day}`;
    const payoutDate = moment(shamsiDateString, "jYYYY/jM/jD").toDate();

    await onSettle({
      storeId: payout.storeId,
      amount: payout.pendingAmount,
      referenceNumber,
      payoutDate: payoutDate.toISOString(),
    });
    setIsSubmitting(false);
  };

  const currentShamsiYear = parseInt(moment().format("jYYYY"));
  const years = Array.from({ length: 7 }, (_, i) => currentShamsiYear + i);
  const daysInMonth = moment(`${year}/${month}`, "jYYYY/jM").jDaysInMonth();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const months = [
    { value: 1, name: "فروردین" },
    { value: 2, name: "اردیبهشت" },
    { value: 3, name: "خرداد" },
    { value: 4, name: "تیر" },
    { value: 5, name: "مرداد" },
    { value: 6, name: "شهریور" },
    { value: 7, name: "مهر" },
    { value: 8, name: "آبان" },
    { value: 9, name: "آذر" },
    { value: 10, name: "دی" },
    { value: 11, name: "بهمن" },
    { value: 12, name: "اسفند" },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div
        className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">
          ثبت تسویه حساب برای: {payout.storeName}
        </h2>
        <p className="mb-2">
          مبلغ:{" "}
          <span className="font-bold">
            {payout.pendingAmount.toLocaleString("fa-IR")} تومان
          </span>
        </p>
        <p className="mb-6">
          شماره شبا:{" "}
          <span className="font-mono" dir="ltr">
            {payout.bankIban || "ثبت نشده"}
          </span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              تاریخ واریز
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.name}
                  </option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label
              htmlFor="referenceNumber"
              className="block text-sm font-medium text-gray-700"
            >
              شماره پیگیری (اختیاری)
            </label>
            <input
              type="text"
              id="referenceNumber"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              placeholder="مثلا: 14040407123456"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-50"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin ml-2" />
              )}
              تایید و ثبت تسویه
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);

  const fetchPayouts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/finance/pending-payouts");
      if (!response.ok) throw new Error("Failed to fetch data");
      const data: Payout[] = await response.json();
      setPayouts(data);
    } catch (error) {
      // Error is now used in toast.error
      toast.error((error as Error).message || "خطا در دریافت لیست تسویه حساب‌ها");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, []);

  const handleSettle = async (details: SettleDetails) => {
    try {
      const response = await fetch("/api/finance/settle-payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });
      if (!response.ok) throw new Error("Failed to settle payout");

      toast.success("تسویه حساب با موفقیت ثبت شد.");
      setSelectedPayout(null);
      fetchPayouts();
    } catch (error) {
      // Error is now used in toast.error
      toast.error((error as Error).message || "خطا در ثبت تسویه حساب");
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">در حال بارگذاری...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">
          مدیریت تسویه حساب‌ها
        </h1>
        <button
          onClick={fetchPayouts}
          className="p-2 rounded-full hover:bg-gray-100"
          title="بارگذاری مجدد"
        >
          <RefreshCw
            className={`h-5 w-5 text-gray-600 ${
              isLoading ? "animate-spin" : ""
            }`}
          />
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right font-medium text-gray-500">
                  فروشگاه
                </th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">
                  شماره شبا
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">
                  مبلغ قابل تسویه (تومان)
                </th>
                <th className="px-6 py-3 text-center font-medium text-gray-500">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payouts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500">
                    هیچ بدهی معوقی برای تسویه حساب وجود ندارد.
                  </td>
                </tr>
              ) : (
                payouts.map((payout) => (
                  <tr key={payout.storeId}>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {payout.storeName}
                    </td>
                    <td className="px-6 py-4 text-gray-500 font-mono" dir="ltr">
                      {payout.bankIban || "ثبت نشده"}
                    </td>
                    <td className="px-6 py-4 text-left font-bold text-lg text-green-600">
                      {payout.pendingAmount.toLocaleString("fa-IR")}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedPayout(payout)}
                        disabled={!payout.bankIban}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        ثبت تسویه حساب
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selectedPayout && (
        <SettleModal
          payout={selectedPayout}
          onClose={() => setSelectedPayout(null)}
          onSettle={handleSettle}
        />
      )}
    </div>
  );
}
