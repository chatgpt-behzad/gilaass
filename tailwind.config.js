// tailwind.config.js

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}", // مسیر تمام فایل‌هایی که کلاس‌های Tailwind توش هستن
  ],
  theme: {
    extend: {
      // نیازی به تعریف colors نیست چون از @theme inline استفاده می‌کنی
      // ولی می‌تونی سایزها، فونت‌ها، radius و... رو اینجا هم extend کنی
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      fontFamily: {
        sans: ["var(--font-vazir)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [],
  darkMode: ["class"], // پشتیبانی از حالت تاریک با کلاس `.dark`
};
