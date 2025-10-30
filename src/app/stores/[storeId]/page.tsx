// مسیر: src/app/stores/[storeId]/page.tsx

import { prisma } from "@/lib/prisma";
import StoreDetailsClient from "@/components/StoreDetailsClient";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { cleanupExpiredOrdersForStore } from "@/lib/actions/order.actions";
import type { SurpriseBag } from "@prisma/client"; // <<-- این خط اصلاح شد

// اینترفیس برای پیشنهادهای ویژه که به کلاینت ارسال می‌شود
interface SerializableSurpriseBag
  extends Omit<
    SurpriseBag,
    | "price"
    | "originalPrice"
    | "availableUnits"
    | "pickupStartTime"
    | "pickupEndTime"
    | "createdAt"
    | "updatedAt"
  > {
  price: number;
  originalPrice: number;
  availableUnits: number;
  pickupStartTime: string | null;
  pickupEndTime: string | null;
  createdAt: string;
  updatedAt: string;
}

// اینترفیس برای اطلاعات کامل فروشگاه که به کلاینت ارسال می‌شود
export interface DetailedStore {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  ownerId: string;
  categoryId: string | null;
  province: string;
  city: string;
  bankInfoVerified: boolean;
  bankIban: string | null;
  nationalId: string | null;
  createdAt: string;
  updatedAt: string;
  surpriseBags: SerializableSurpriseBag[];
  avgRating: number;
  ratingCount: number;
  isFavorited: boolean;
}

// تابع برای واکشی اطلاعات از سرور
async function getStoreDetails(storeId: string): Promise<DetailedStore | null> {
  await cleanupExpiredOrdersForStore(storeId);

  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const store = await prisma.store.findUnique({
      where: { id: storeId },
      include: {
        surpriseBags: { orderBy: { createdAt: "desc" } },
        ratings: true,
        favoritedBy: userId
          ? { where: { id: userId }, select: { id: true } }
          : false,
      },
    });

    if (!store) return null;

    const serializableSurpriseBags: SerializableSurpriseBag[] =
      store.surpriseBags.map((bag) => ({
        ...bag,
        price: Number(bag.price),
        originalPrice: Number(bag.originalPrice),
        availableUnits: Number(bag.availableUnits),
        pickupStartTime: bag.pickupStartTime?.toISOString() || null,
        pickupEndTime: bag.pickupEndTime?.toISOString() || null,
        createdAt: bag.createdAt.toISOString(),
        updatedAt: bag.updatedAt.toISOString(),
      }));

    const ratingCount = store.ratings.length;
    const avgRating =
      ratingCount > 0
        ? store.ratings.reduce((acc, r) => acc + r.score, 0) / ratingCount
        : 0;

    const isFavorited =
      Array.isArray(store.favoritedBy) && store.favoritedBy.length > 0;

    const result: DetailedStore = {
      id: store.id,
      name: store.name,
      address: store.address,
      latitude: store.latitude,
      longitude: store.longitude,
      imageUrl: store.imageUrl,
      ownerId: store.ownerId,
      categoryId: store.categoryId,
      province: store.province,
      city: store.city,
      bankInfoVerified: store.bankInfoVerified,
      bankIban: store.bankIban,
      nationalId: store.nationalId,
      createdAt: store.createdAt.toISOString(),
      updatedAt: store.updatedAt.toISOString(),
      surpriseBags: serializableSurpriseBags,
      avgRating: parseFloat(avgRating.toFixed(1)),
      ratingCount,
      isFavorited,
    };

    return result;
  } catch (error) {
    console.error("Failed to fetch store details:", error);
    return null;
  }
}

// اینترفیس برای پراپ‌های صفحه
interface StoreDetailPageProps {
  params: Promise<{ storeId: string }>;
}

// کامپوننت اصلی صفحه
export default async function StoreDetailPage({
  params,
}: StoreDetailPageProps) {
  const { storeId } = await params;
  const store = await getStoreDetails(storeId);

  if (!store) {
    notFound();
  }

  return <StoreDetailsClient store={store} />;
}
