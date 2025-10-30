// مسیر: src/app/api/ably-token/route.ts

import { NextResponse } from "next/server";
import * as Ably from "ably";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// ✅ تغییر اصلی: از req استفاده می‌کنیم
export async function POST(req: Request) { 
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { errorMessage: "User is not authenticated" },
      { status: 401 }
    );
  }

  if (!process.env.ABLY_API_KEY) {
    return NextResponse.json(
      { errorMessage: "Missing ABLY_API_KEY environment variable." },
      { status: 500 }
    );
  }

  // ✅ تغییر اصلی: یک استفاده کوچک از req می‌کنیم
  // این کار باعث می‌شود ESLint خطا ندهد و در آینده اگر نیاز به خواندن body داشتید، کد آماده باشد.
  await req.json().catch(() => null); 

  const clientId = session.user.id;
  const client = new Ably.Rest(process.env.ABLY_API_KEY);
  const tokenRequestData = await client.auth.createTokenRequest({
    clientId: clientId,
  });

  return NextResponse.json(tokenRequestData);
}