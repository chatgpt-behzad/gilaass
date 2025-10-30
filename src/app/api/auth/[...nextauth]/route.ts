// src/app/api/auth/[...nextauth]/route.ts

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth"; // <-- از فایل جدید ایمپورت می‌شود

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
