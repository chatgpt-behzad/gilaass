// مسیر: src/lib/sms.ts

// ❌ دیگر به undici نیازی نداریم
// import { Agent } from "undici";

const apiPath = process.env.MELIPAYAMAK_API_PATH;
const MELIPAYAMAK_HOSTNAME = "console.melipayamak.com";
const SMS_TIMEOUT = 15000; // 15 ثانیه

export async function sendSms(
  to: string,
  bodyId: number,
  args: string[]
): Promise<{ success: boolean; message: string }> {
  if (!apiPath) {
    const errorMsg = "MeliPayamak API Path is not set.";
    console.warn(`[SMS_SERVICE_ERROR] ${errorMsg}`);
    return { success: false, message: errorMsg };
  }

  const payload = { bodyId, to, args };
  const data = JSON.stringify(payload);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SMS_TIMEOUT);

  try {
    // ✅ کد fetch ساده شده و بدون dispatcher سفارشی
    const response = await fetch(
      `https://${MELIPAYAMAK_HOSTNAME}/api/send/shared/${apiPath}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: data,
        signal: controller.signal,
      }
    );

    const responseData = await response.json();
    const expectedSuccessMessage = "ارسال موفق بود";

    if (
      !response.ok ||
      (responseData.status &&
        responseData.status.trim() !== expectedSuccessMessage)
    ) {
      const errorMessage =
        responseData.status || `HTTP error! status: ${response.status}`;
      return { success: false, message: `خطا در سرویس پیامک: ${errorMessage}` };
    }

    return { success: true, message: "پیامک با موفقیت ارسال شد." };
  } catch (error) {
    if ((error as Error).name === "AbortError") {
      return { success: false, message: "سرویس پیامک پاسخ نداد (Timeout)." };
    }
    // این همان خطایی است که شما دریافت می‌کنید
    return { success: false, message: "خطای شبکه در اتصال به سرویس پیامک." };
  } finally {
    clearTimeout(timeoutId);
  }
}