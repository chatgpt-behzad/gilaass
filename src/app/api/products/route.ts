// مسیر: src/app/api/products/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { UnitType, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache"; // ۱. ایمپورت کردن revalidatePath

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      return NextResponse.json(
        { error: "شما فروشگاهی برای اضافه کردن محصول ندارید." },
        { status: 403 }
      );
    }

    if (!store.bankInfoVerified) {
      return NextResponse.json(
        {
          error:
            "حساب بانکی شما هنوز تایید نشده است. لطفاً ابتدا اطلاعات خود را در پروفایل تکمیل کرده و منتظر تایید ادمین بمانید.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      price,
      originalPrice,
      unitType,
      availableUnits,
      imageUrls,
      pickupStartTime,
      pickupEndTime,
    } = body;

    if (
      !name ||
      price == null ||
      originalPrice == null ||
      !pickupStartTime ||
      !pickupEndTime ||
      !unitType ||
      availableUnits == null
    ) {
      return NextResponse.json(
        { error: "اطلاعات محصول ناقص است." },
        { status: 400 }
      );
    }

    const newSurpriseBag = await prisma.surpriseBag.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        originalPrice: parseFloat(originalPrice),
        unitType: unitType as UnitType,
        availableUnits: new Prisma.Decimal(availableUnits),
        imageUrls: imageUrls || [],
        pickupStartTime: new Date(pickupStartTime),
        pickupEndTime: new Date(pickupEndTime),
        store: {
          connect: { id: store.id },
        },
      },
    });

    // ===== شروع تغییرات اصلی =====
    // ۲. پاک کردن کش صفحات مربوطه پس از ایجاد محصول
    revalidatePath(`/stores/${store.id}`); // صفحه عمومی فروشگاه
    revalidatePath("/dashboard?view=manage-products"); // لیست محصولات در داشبورد فروشنده
    // ===== پایان تغییرات اصلی =====
    return NextResponse.json(newSurpriseBag, { status: 201 });
  } catch (error) {
    console.error("CREATE_PRODUCT_ERROR", error);
    return NextResponse.json({ error: "خطای داخلی سرور" }, { status: 500 });
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      return NextResponse.json([]);
    }

    const surpriseBags = await prisma.surpriseBag.findMany({
      where: {
        storeId: store.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // تبدیل فیلدهای Decimal به number برای ارسال به کلاینت
    const serializableBags = surpriseBags.map((bag) => ({
      ...bag,
      price: Number(bag.price),
      originalPrice: Number(bag.originalPrice),
      availableUnits: Number(bag.availableUnits),
    }));

    return NextResponse.json(serializableBags);
  } catch (error) {
    console.error("GET_PRODUCTS_ERROR", error);
    return new NextResponse("خطای داخلی سرور", { status: 500 });
  }
}
