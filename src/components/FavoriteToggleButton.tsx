// مسیر: src/components/FavoriteToggleButton.tsx

"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { Loader2 } from "lucide-react";

interface FavoriteToggleButtonProps {
  storeId: string;
  initialIsFavorited: boolean;
}

export default function FavoriteToggleButton({
  storeId,
  initialIsFavorited,
}: FavoriteToggleButtonProps) {
  const { status } = useSession();
  const router = useRouter();
  const [isFavorited, setIsFavorited] = useState(initialIsFavorited);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleFavorite = async (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    e.preventDefault();

    if (status !== "authenticated") {
      toast.error("برای افزودن به علاقه‌مندی‌ها، لطفا ابتدا وارد شوید.");
      router.push("/auth");
      return;
    }

    setIsLoading(true);
    const previousIsFavorited = isFavorited;
    setIsFavorited((prev) => !prev);

    try {
      const response = await fetch(`/api/stores/${storeId}/favorite`, {
        method: "POST",
      });
      if (!response.ok) {
        setIsFavorited(previousIsFavorited);
        toast.error("خطایی در سرور رخ داد");
      }
    } catch (error) {
      // Error is now used
      console.error("Favorite toggle error:", error);
      setIsFavorited(previousIsFavorited);
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={isLoading || status === "loading"}
      className="p-2 text-red-500 hover:text-red-400 transition-all disabled:opacity-50"
      aria-label="افزودن به علاقه‌مندی‌ها"
    >
      {isLoading ? (
        <Loader2 className="animate-spin" size={24} />
      ) : isFavorited ? (
        <FaHeart size={24} />
      ) : (
        <FaRegHeart size={24} />
      )}
    </button>
  );
}
