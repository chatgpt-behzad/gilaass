import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  // کوکی توکن را پاک می‌کنیم
  (await cookies()).set("token", "", { expires: new Date(0), path: "/" });
  return NextResponse.json({ message: "خروج موفقیت‌آمیز بود." });
}
