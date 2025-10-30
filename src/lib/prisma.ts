// مسیر: src/lib/prisma.ts

/*حالت لاگ برای لوکال فعال کن*/
/*
import { PrismaClient } from "@prisma/client";

// به جای export default، مستقیما متغیر رو export می‌کنیم
export const prisma = new PrismaClient({
  log: ["query"],
});

*/
// مسیر: src/lib/prisma.ts

import { PrismaClient } from "@prisma/client";

// با این تغییر، لاگ کوئری‌ها فقط وقتی npm run dev را اجرا می‌کنید نمایش داده می‌شود.
export const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "info", "warn", "error"]
      : ["error"],
});
