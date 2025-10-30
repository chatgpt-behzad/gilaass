// مسیر: src/components/dashboard/views/MyFavoritesView.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import StoreCard from "@/components/StoreCard";
import { Loader2, Heart, RotateCw } from "lucide-react";
import type { SerializableStore } from "@/app/page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorWithMessage {
  message: string;
}

function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}


export default function MyFavoritesView() {
  const [favoriteStores, setFavoriteStores] = useState<SerializableStore[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wrapped fetchFavorites in useCallback
  const fetchFavorites = useCallback(async (isInitialLoad = false) => {
    if (isInitialLoad) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const response = await fetch("/api/users/me/favorites");
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          (errorData as ErrorWithMessage)?.message || "خطا در دریافت اطلاعات از سرور"
        );
      }
      const data: SerializableStore[] = await response.json();
      setFavoriteStores(data);
    } catch (err: unknown) {
        if (isErrorWithMessage(err)) {
            setError(err.message);
        } else {
            setError("مشکلی در دریافت علاقه‌مندی‌ها پیش آمد.");
        }
    } finally {
      if (isInitialLoad) {
        setIsLoading(false);
      } else {
        setIsRefreshing(false);
      }
    }
  }, []); // Empty dependency array as it has no external dependencies that change

  useEffect(() => {
    fetchFavorites(true);
  }, [fetchFavorites]); // Now depends on the memoized fetchFavorites

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-gray-500" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-20">
          <p className="text-red-500">{error}</p>
        </div>
      );
    }

    if (favoriteStores.length === 0) {
      return (
        <div className="text-center py-20 text-muted-foreground">
          <p>شما هنوز هیچ فروشگاهی را به علاقه‌مندی‌های خود اضافه نکرده‌اید.</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {favoriteStores.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-red-100/60 p-3 rounded-lg">
            <Heart className="h-8 w-8 text-red-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              علاقه‌مندی‌های من
            </h1>
            <p className="text-muted-foreground mt-1">
              فروشگاه‌هایی که دوست دارید را اینجا پیدا کنید.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => fetchFavorites(false)}
          disabled={isRefreshing || isLoading}
        >
          <RotateCw className={cn("h-4 w-4", (isRefreshing || isLoading) && "animate-spin")} />
        </Button>
      </div>

      <div className="bg-white p-4 md:p-6 rounded-lg shadow-md border">
        {renderContent()}
      </div>
    </div>
  );
}
