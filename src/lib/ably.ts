// مسیر: src/lib/ably.ts

import * as Ably from "ably";
import { NOTIFICATION_CHANNEL } from "./ably-constants"; // ✅ تغییر اصلی: ایمپورت از فایل جدید

if (!process.env.ABLY_API_KEY) {
  throw new Error("ABLY_API_KEY is not defined in the environment variables.");
}

const ablyRest = new Ably.Rest({ key: process.env.ABLY_API_KEY });

// ❌ دیگر این خط را export نمی‌کنیم
// export const NOTIFICATION_CHANNEL = "gilaass-notifications";

export async function publishNotification(eventName: string, data: unknown) {
  try {
    const channel = ablyRest.channels.get(NOTIFICATION_CHANNEL); // استفاده از مقدار ایمپورت شده
    await channel.publish(eventName, data);
    console.log(`Published '${eventName}' to channel '${NOTIFICATION_CHANNEL}'`);
  } catch (error) {
    console.error("Error publishing notification to Ably:", error);
  }
}