// ecosystem.config.cjs

module.exports = {
  apps: [
    {
      name: "gilaass-app", // نام اپلیکیشن Next.js شما
      script: "pnpm", // دستوری که باید اجرا شود
      args: "start", // آرگومان‌های دستور (pnpm start)
      cwd: "./", // دایرکتوری اجرایی
      instances: 1, // تعداد نمونه‌ها (برای Next.js همیشه 1)
      autorestart: true, // ری‌استارت خودکار در صورت کرش
      watch: false, // مشاهده تغییرات و ری‌استارت (برای dev خوبه، برای start نه)
      max_memory_restart: "1G", // ری‌استارت در صورت مصرف بیش از حد حافظه
    },
    {
      name: "gilaass-socket", // نام سرور سوکت شما
      script: "socket-server.js", // فایلی که باید اجرا شود
      cwd: "./", // دایرکتوری اجرایی
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "100M",
    },
  ],
};
