// مسیر: src/components/AblyProvider.tsx

"use client";

// ✅ تغییر اصلی و کلیدی اینجاست
import Ably from "ably"; // استفاده از پکیج اصلی ably
import { AblyProvider as AblyNextProvider } from "ably/react";
import React from "react";

const client = new Ably.Realtime({ // ✅ و از Ably.Realtime بدون .Promise استفاده می‌کنیم
  authUrl: "/api/ably-token",
  authMethod: "POST",
});

export default function AblyProvider({ children }: { children: React.ReactNode }) {
  return <AblyNextProvider client={client}>{children}</AblyNextProvider>;
}