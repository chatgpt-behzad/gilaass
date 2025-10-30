// مسیر: src/app/api/products/[productId]/route.ts

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { UnitType, Prisma } from "@prisma/client";

// ۱. تایپ ورودی توابع را اصلاح می‌کنیم
type RouteContext = {
  params: Promise<{ productId: string }>;
};

export async function PUT(req: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);
  // ۲. قبل از استفاده، await می‌کنیم
  const { productId } = await context.params;

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    if (!store.bankInfoVerified) {
      return NextResponse.json(
        {
          error:
            "حساب بانکی شما هنوز تایید نشده است. امکان ویرایش محصول وجود ندارد.",
        },
        { status: 403 }
      );
    }

    const productToUpdate = await prisma.surpriseBag.findUnique({
      where: { id: productId },
    });

    if (!productToUpdate || productToUpdate.storeId !== store.id) {
      return NextResponse.json(
        { error: "Product not found or you do not have permission to edit it" },
        { status: 404 }
      );
    }

    const body = await req.json();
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

    const updatedProduct = await prisma.surpriseBag.update({
      where: { id: productId },
      data: {
        name,
        description,
        price: parseFloat(price),
        originalPrice: parseFloat(originalPrice),
        unitType: unitType as UnitType,
        availableUnits: new Prisma.Decimal(availableUnits),
        imageUrls,
        pickupStartTime: pickupStartTime ? new Date(pickupStartTime) : null,
        pickupEndTime: pickupEndTime ? new Date(pickupEndTime) : null,
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("PRODUCT_UPDATE_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  const session = await getServerSession(authOptions);
  // ۲. قبل از استفاده، await می‌کنیم
  const { productId } = await context.params;

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: session.user.id },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    if (!store.bankInfoVerified) {
      return NextResponse.json(
        {
          error:
            "حساب بانکی شما هنوز تایید نشده است. امکان حذف محصول وجود ندارد.",
        },
        { status: 403 }
      );
    }

    const productToDelete = await prisma.surpriseBag.findUnique({
      where: { id: productId },
    });

    if (!productToDelete || productToDelete.storeId !== store.id) {
      return NextResponse.json(
        { error: "Product not found or permission denied" },
        { status: 404 }
      );
    }

    const orderCount = await prisma.order.count({
      where: { surpriseBagId: productId },
    });

    if (orderCount > 0) {
      return NextResponse.json(
        { error: "امکان حذف محصولی که سابقه سفارش دارد وجود ندارد." },
        { status: 400 }
      );
    }

    await prisma.surpriseBag.delete({
      where: { id: productId },
    });

    return NextResponse.json(
      { message: "Product deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("PRODUCT_DELETE_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// این تابع GET از پروژه اصلی شماست و برای نمایش عمومی محصول استفاده می‌شود
export async function GET(request: Request, context: RouteContext) {
  try {
    // ۲. قبل از استفاده، await می‌کنیم
    const { productId } = await context.params;

    if (!productId) {
      return new NextResponse("Product ID is required", { status: 400 });
    }

    const surpriseBag = await prisma.surpriseBag.findUnique({
      where: { id: productId },
      include: {
        store: {
          select: {
            name: true,
            id: true,
          },
        },
      },
    });

    if (!surpriseBag) {
      return new NextResponse("Product not found", { status: 404 });
    }

    const serializableBag = {
      ...surpriseBag,
      price: Number(surpriseBag.price),
      originalPrice: Number(surpriseBag.originalPrice),
      availableUnits: Number(surpriseBag.availableUnits),
    };

    return NextResponse.json(serializableBag);
  } catch (error) {
    console.error("GET_PRODUCT_BY_ID_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
