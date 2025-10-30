//dada
import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="flex items-center justify-center min-h-screen bg-gray-100 font-sans"
        >
          در حال بارگذاری صفحه ورود...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
