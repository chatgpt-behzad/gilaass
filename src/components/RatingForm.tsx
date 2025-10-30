"use client";

import { useState, FormEvent } from "react";
import StarRating from "./StarRating";

type RatingFormProps = {
  orderId: string;
  onRatingSuccess: () => void;
};

// Define a type for the expected error response from the API
interface ApiError {
  message: string;
  // Add other properties if your API returns more error details
}

// Type guard to check if an error is an ApiError
function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as ApiError).message === "string"
  );
}

export default function RatingForm({
  orderId,
  onRatingSuccess,
}: RatingFormProps) {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (score === 0) {
      setError("لطفاً حداقل یک ستاره امتیاز دهید.");
      return;
    }
    console.log("Submitting rating for Order ID:", orderId);
    console.log("With Score:", score);
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, score, comment }),
      });

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => ({ message: "خطا در ثبت امتیاز" }));
        if (isApiError(data)) {
          throw new Error(data.message);
        }
        throw new Error("خطا در ثبت امتیاز");
      }

      onRatingSuccess();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("یک خطای ناشناخته رخ داد.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 p-4 border rounded-lg bg-gray-50"
    >
      <p className="text-sm font-semibold mb-2">به این خرید امتیاز دهید:</p>
      <div className="flex justify-center mb-3">
        <StarRating rating={score} setRating={setScore} />
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="نظر خود را بنویسید (اختیاری)"
        className="w-full p-2 border rounded-md"
        rows={3}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full mt-3 px-4 py-2 font-bold text-white bg-indigo-500 rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
      >
        {loading ? "در حال ثبت..." : "ثبت امتیاز"}
      </button>
    </form>
  );
}
