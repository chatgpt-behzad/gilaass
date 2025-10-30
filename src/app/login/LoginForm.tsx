//dada
"use client";

import { useState, FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

// فقط نام تابع تغییر کرده است
export default function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const errorKey = searchParams.get("error");

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);

    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: true,
      callbackUrl: "/profile",
    });

    if (result?.error) {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="flex items-center justify-center min-h-screen bg-gray-100 font-sans"
    >
      <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">
          ورود به حساب کاربری
        </h1>

        {errorKey === "InvalidCredentials" && (
          <div className="p-3 mb-4 text-red-700 bg-red-100 rounded-md text-center">
            نام کاربری یا رمز عبور اشتباه است.
          </div>
        )}
        {errorKey === "MissingCredentials" && (
          <div className="p-3 mb-4 text-red-700 bg-red-100 rounded-md text-center">
            لطفا تمام فیلدها را پر کنید.
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label
              className="block mb-2 text-sm font-bold text-gray-700"
              htmlFor="identifier"
            >
              ایمیل یا شماره موبایل
            </label>
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow appearance-none focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-6">
            <label
              className="block mb-2 text-sm font-bold text-gray-700"
              htmlFor="password"
            >
              رمز عبور
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow appearance-none focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded-md hover:bg-blue-700 focus:outline-none focus:shadow-outline disabled:bg-gray-400"
            >
              {loading ? "در حال ورود..." : "ورود"}
            </button>
          </div>
        </form>

        <div className="my-4 flex items-center">
          <hr className="flex-grow border-t border-gray-300" />
          <span className="mx-4 text-gray-500">یا</span>
          <hr className="flex-grow border-t border-gray-300" />
        </div>

        <button
          onClick={() => signIn("google", { callbackUrl: "/profile" })}
          className="w-full flex items-center justify-center px-4 py-2 font-bold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100 focus:outline-none focus:shadow-outline"
        >
          ورود با گوگل
        </button>
      </div>
    </div>
  );
}
