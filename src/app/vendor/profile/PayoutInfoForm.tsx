"use client";

import { useFormState } from "react-dom";
import { updatePayoutInfo } from "./actions";

interface PayoutInfo {
  nationalId: string | null;
  bankCardNumber: string | null;
  bankIban: string | null;
  bankInfoVerified: boolean;
}

function SubmitButton() {
  return (
    <button
      type="submit"
      className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 rounded-lg text-center"
    >
      ذخیره اطلاعات مالی
    </button>
  );
}

export default function PayoutInfoForm({
  payoutInfo,
}: {
  payoutInfo: PayoutInfo;
}) {
  const [state, formAction] = useFormState(updatePayoutInfo, {
    success: false,
    message: "",
  });

  return (
    <form
      action={formAction}
      className="space-y-6 mt-8 p-6 bg-white rounded-lg shadow-md"
    >
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          اطلاعات تسویه حساب
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          این اطلاعات برای واریز وجه فروش شما استفاده خواهد شد. لطفاً در وارد
          کردن آن‌ها دقت کنید.
        </p>
        {payoutInfo.bankInfoVerified && (
          <p className="mt-2 text-sm text-green-600 p-3 bg-green-50 rounded-lg">
            ✓ اطلاعات حساب شما توسط ادمین تایید شده است.
          </p>
        )}
        {!payoutInfo.bankInfoVerified && payoutInfo.bankIban && (
          <p className="mt-2 text-sm text-yellow-600 p-3 bg-yellow-50 rounded-lg">
            ! اطلاعات حساب شما در انتظار تایید توسط ادمین است.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="nationalId"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            کد ملی
          </label>
          <input
            type="text"
            name="nationalId"
            id="nationalId"
            defaultValue={payoutInfo.nationalId ?? ""}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            placeholder="کد ملی صاحب حساب (۱۰ رقم)"
            maxLength={10}
            pattern="[0-9]{10}"
            required
          />
        </div>
        <div>
          <label
            htmlFor="bankCardNumber"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            شماره کارت
          </label>
          <input
            type="text"
            name="bankCardNumber"
            id="bankCardNumber"
            defaultValue={payoutInfo.bankCardNumber ?? ""}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 ltr"
            placeholder="۱۶ رقم کارت بانکی"
            maxLength={16}
            pattern="[0-9]{16}"
            required
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="bankIban"
          className="block mb-2 text-sm font-medium text-gray-900"
        >
          شماره شبا (بدون IR)
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
            IR
          </span>
          <input
            type="text"
            name="bankIban"
            id="bankIban"
            defaultValue={
              payoutInfo.bankIban?.startsWith("IR")
                ? payoutInfo.bankIban.substring(2)
                : payoutInfo.bankIban ?? ""
            }
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 pl-12 ltr"
            placeholder="۲۴ رقم شماره شبا"
            maxLength={24}
            pattern="[0-9]{24}"
            required
          />
        </div>
        <p className="mt-1 text-xs text-gray-500">
          شماره شبا را بدون IR وارد کنید (۲۴ رقم)
        </p>
      </div>

      {state.message && (
        <div
          className={`p-4 text-sm rounded-lg ${
            state.success
              ? "text-green-700 bg-green-100 border border-green-300"
              : "text-red-700 bg-red-100 border border-red-300"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
