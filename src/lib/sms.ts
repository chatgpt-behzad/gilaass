// مسیر: src/lib/sms.ts

import { Agent } from "undici";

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
    const dispatcher = new Agent({
      connections: 1,
      connect: {
        family: 4, // اجبار به استفاده از IPv4
      },
    });

    // *** شروع اصلاح نهایی برای بیلد موفق ***
    // ما به تایپ‌اسکریپت می‌گوییم که این آبجکت علاوه بر پراپرتی‌های RequestInit،
    // شامل پراپرتی dispatcher هم هست.
    const fetchOptions = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: data,
      dispatcher, // این پراپرتی در زمان اجرا توسط fetch در Node.js درک می‌شود
      signal: controller.signal,
    } as RequestInit; // <-- تغییر اصلی اینجاست: استفاده از `as RequestInit`
    // *** پایان اصلاح نهایی ***

    const response = await fetch(
      `https://${MELIPAYAMAK_HOSTNAME}/api/send/shared/${apiPath}`,
      fetchOptions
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
    return { success: false, message: "خطای شبکه در اتصال به سرویس پیامک." };
  } finally {
    clearTimeout(timeoutId);
  }
}
