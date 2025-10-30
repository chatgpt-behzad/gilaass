"use client";

import { useState, FormEvent } from "react";

// Define a type for the error object if its structure is known
// For example, if it's always an object with a 'message' property:
interface ErrorWithMessage {
  message: string;
}

// Type guard to check if the error is of the known type
function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}


export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email || undefined, // Send undefined if empty to match backend logic
          mobileNumber: mobileNumber || undefined, // Send undefined if empty
          name,
          password,
        }),
      });

      // It's safer to check response.ok before trying to parse JSON
      if (!response.ok) {
        // Try to parse error message from response body
        const errorData = await response.json().catch(() => null); // Attempt to parse JSON, fall back to null
        const errorMessage = errorData?.message || response.statusText || "خطایی رخ داده است";
        throw new Error(errorMessage);
      }

      const data: { name?: string; email?: string } = await response.json();
      setSuccess(`کاربر "${data.name || data.email}" با موفقیت ساخته شد!`);
      setEmail("");
      setMobileNumber("");
      setName("");
      setPassword("");
    } catch (err: unknown) {
      if (isErrorWithMessage(err)) {
        setError(err.message);
      } else {
        setError("یک خطای ناشناخته رخ داد.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    // افزودن dir="rtl" برای چیدمان راست‌به‌چپ
    <div
      dir="rtl"
      className="flex items-center justify-center min-h-screen bg-gray-100 font-sans"
    >
      <div className="p-8 bg-white rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">
          ایجاد حساب کاربری
        </h1>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="p-3 mb-4 text-red-700 bg-red-100 rounded-md text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 mb-4 text-green-700 bg-green-100 rounded-md text-center">
              {success}
            </div>
          )}

          <div className="mb-4">
            <label
              className="block mb-2 text-sm font-bold text-gray-700"
              htmlFor="name"
            >
              نام
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow appearance-none focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-4">
            <label
              className="block mb-2 text-sm font-bold text-gray-700"
              htmlFor="email"
            >
              ایمیل
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow appearance-none focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-4">
            <label
              className="block mb-2 text-sm font-bold text-gray-700"
              htmlFor="mobile"
            >
              شماره موبایل
            </label>
            <input
              id="mobile"
              type="text"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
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
              className="w-full px-3 py-2 leading-tight text-gray-700 border rounded shadow appearance-none focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded-md hover:bg-blue-700 focus:outline-none focus:shadow-outline disabled:bg-gray-400"
            >
              {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
