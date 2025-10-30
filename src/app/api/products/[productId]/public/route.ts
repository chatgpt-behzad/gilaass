import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  context: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = (await context.params);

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
