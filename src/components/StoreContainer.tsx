// مسیر: src/components/StoreContainer.tsx

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import StoreCard from "./StoreCard";
import { useDebounce } from "@/hooks/useDebounce";
import type { SerializableStore } from "@/app/page";
import { Loader2, Search, LocateFixed } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import CategorySlider from "./CategorySlider";
import type { MapDisplayProps } from "./MapDisplay";

interface SerializableCategory {
  id: string;
  name: string;
}

interface StoreContainerProps {
  stores: SerializableStore[];
  categories: SerializableCategory[];
}

type SearchType = "store" | "city" | "province";

interface StoresApiResponse {
  stores: SerializableStore[];
  center?: [number, number] | null;
}

interface ApiError {
  message: string;
}
function isApiError(error: unknown): error is ApiError {
  return typeof error === "object" && error !== null && "message" in error;
}

export default function StoreContainer({
  stores: initialStores,
  categories,
}: StoreContainerProps) {
  const MapDisplay = useMemo(
    () =>
      dynamic<MapDisplayProps>(() => import("@/components/MapDisplay"), {
        ssr: false,
        loading: () => (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
            <p className="mr-2">در حال بارگذاری نقشه...</p>
          </div>
        ),
      }),
    []
  );

  const [stores, setStores] = useState<SerializableStore[]>(initialStores);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );
  const [searchRadius, setSearchRadius] = useState(10);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [searchType, setSearchType] = useState<SearchType>("store");
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    32.4279, 53.688,
  ]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const fetchStores = useCallback(async () => {
    if (!debouncedSearchTerm && !activeCategoryId && !userLocation) {
      setStores(initialStores);
      if (!userLocation) {
        setMapCenter([32.4279, 53.688]);
      }
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLocationError(null);
    const params = new URLSearchParams();

    if (debouncedSearchTerm) {
      params.append(searchType, debouncedSearchTerm);
    } else if (userLocation) {
      params.append("lat", userLocation[0].toString());
      params.append("lng", userLocation[1].toString());
    }

    if (activeCategoryId) {
      params.append("categoryId", activeCategoryId);
    }

    try {
      const res = await fetch(`/api/stores/public?${params.toString()}`);
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(
          (errorData as ApiError)?.message || "خطا در دریافت اطلاعات فروشگاه‌ها"
        );
      }

      const data: StoresApiResponse = await res.json();
      setStores(data.stores);

      if (data.center) {
        setMapCenter(data.center);
      } else if (userLocation) {
        setMapCenter(userLocation);
      } else if (data.stores.length > 0) {
        const avgLat =
          data.stores.reduce((sum, store) => sum + store.latitude, 0) /
          data.stores.length;
        const avgLng =
          data.stores.reduce((sum, store) => sum + store.longitude, 0) /
          data.stores.length;
        if (!isNaN(avgLat) && !isNaN(avgLng)) {
          setMapCenter([avgLat, avgLng]);
        }
      }
    } catch (error: unknown) {
      console.error("Failed to fetch stores:", error);
      if (isApiError(error)) {
        setLocationError(error.message);
      } else {
        setLocationError("یک خطای ناشناخته در دریافت فروشگاه‌ها رخ داد.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedSearchTerm,
    activeCategoryId,
    userLocation,
    searchType,
    initialStores,
  ]);

  // ===== شروع اصلاح اصلی و نهایی =====
  // این useEffect حالا به صورت مستقیم به تغییرات فیلترها گوش می‌دهد
  useEffect(() => {
    if (isMounted) {
      fetchStores();
    }
  }, [isMounted, fetchStores, debouncedSearchTerm, activeCategoryId, userLocation]);
  // ===== پایان اصلاح اصلی و نهایی =====

  const handleFindNearbyStores = () => {
    setSearchTerm("");
    setActiveCategoryId(null);
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
      },
      () => {
        setLocationError(
          "برای پیدا کردن فروشگاه‌های نزدیک، لطفاً دسترسی به موقعیت مکانی را فعال کنید."
        );
        setIsLoading(false);
        setUserLocation(null);
      }
    );
  };

  const filteredStoresByRadius = useMemo(() => {
    if (!userLocation) return stores;
    return stores.filter(
      (store) => store.distance != null && store.distance <= searchRadius
    );
  }, [stores, userLocation, searchRadius]);

  const handleCategoryClick = (categoryId: string | null) => {
    setActiveCategoryId(categoryId);
  };

  const handleSearchTypeChange = (type: SearchType) => {
    if (searchType !== type) {
      setSearchTerm("");
      setUserLocation(null);
      setSearchType(type);
    }
  };

  const StoreListContent = (
    <>
      <h2 className="text-2xl font-bold mb-6 mt-12">لیست فروشگاه‌ها</h2>
      <div className="min-h-[200px]">
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-gray-400" />
          </div>
        ) : stores.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground bg-card p-8 rounded-lg shadow-sm">
            <p>هیچ فروشگاهی با این مشخصات یافت نشد.</p>
          </div>
        )}
      </div>
    </>
  );

  const CategorySliderContent = (
    <div className="mb-8">
      <h3 className="text-xl font-bold mb-4">فیلتر بر اساس دسته‌بندی</h3>
      <CategorySlider
        categories={categories}
        activeCategoryId={activeCategoryId}
        onCategoryClick={handleCategoryClick}
      />
    </div>
  );

  const categorySliderContainer = isMounted
    ? document.getElementById("category-slider-container")
    : null;
  const storeListContainer = isMounted
    ? document.getElementById("store-list-container")
    : null;

  return (
    <>
      <div className="p-4 sm:p-6 bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl border border-white/20">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative w-full">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 pointer-events-none" />
            <input
              type="text"
              placeholder={`جستجو بر اساس نام ${
                searchType === "store"
                  ? "فروشگاه"
                  : searchType === "city"
                  ? "شهر"
                  : "استان"
              }...`}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setUserLocation(null);
              }}
              className="w-full p-3 pr-12 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#45ada1] bg-white/10 text-white placeholder:text-gray-300"
            />
          </div>
          <Button
            onClick={handleFindNearbyStores}
            disabled={isLoading && !!userLocation}
            className="w-full md:w-auto font-bold py-3 px-6 h-auto text-base text-white border border-white/50 hover:bg-white/20"
            style={{ backgroundColor: "transparent" }}
          >
            {isLoading && userLocation ? (
              <Loader2 className="animate-spin mx-auto" />
            ) : (
              <>
                <LocateFixed className="ml-2 h-5 w-5" />
                پیدا کردن نزدیک‌ترین‌ها
              </>
            )}
          </Button>
        </div>
        <div className="mt-4 flex justify-center items-center gap-1 rounded-lg bg-black/20 p-1">
          {(["store", "city", "province"] as SearchType[]).map((type) => (
            <button
              key={type}
              onClick={() => handleSearchTypeChange(type)}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                searchType === type
                  ? "bg-white/90 shadow-sm text-gray-800"
                  : "text-gray-200 hover:bg-white/20"
              )}
            >
              {type === "store" && "نام فروشگاه"}
              {type === "city" && "نام شهر"}
              {type === "province" && "نام استان"}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[450px] w-full rounded-xl overflow-hidden border-2 border-white/20 shadow-lg my-12">
        <MapDisplay
          stores={filteredStoresByRadius}
          userLocation={userLocation}
          searchRadius={searchRadius}
          center={mapCenter}
        />
      </div>

      {userLocation && (
        <div className="my-8 p-4 bg-card/60 backdrop-blur-lg rounded-lg shadow-sm border border-white/20">
          <label
            htmlFor="radius"
            className="block text-center text-sm font-medium text-white drop-shadow"
          >
            شعاع جستجو:{" "}
            <span className="font-bold text-lg" style={{ color: "#99f6e4" }}>
              {searchRadius}
            </span>{" "}
            کیلومتر
          </label>
          <div className="relative pt-2">
            <input
              id="radius"
              type="range"
              min="1"
              max="50"
              value={searchRadius}
              onChange={(e) => setSearchRadius(Number(e.target.value))}
              className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: "#45ada1" }}
            />
            <div className="flex justify-between w-full px-1 mt-2">
              {[1, 10, 20, 30, 40, 50].map((value) => (
                <span key={value} className="text-xs text-gray-300 drop-shadow">
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {locationError && (
        <p className="text-red-300 text-center mb-4 bg-red-900/50 p-2 rounded-md">
          {locationError}
        </p>
      )}

      {categorySliderContainer &&
        createPortal(CategorySliderContent, categorySliderContainer)}
      {storeListContainer &&
        createPortal(StoreListContent, storeListContainer)}
    </>
  );
}