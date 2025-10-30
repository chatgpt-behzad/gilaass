import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        store: true,
      },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error("GET_VENDOR_PROFILE_ERROR", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "VENDOR") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const { imageUrl } = body;

    if (typeof imageUrl !== "string") {
      return new NextResponse("Invalid imageUrl", { status: 400 });
    }

    const updatedStore = await prisma.store.update({
      where: {
        ownerId: session.user.id,
      },
      data: {
        imageUrl: imageUrl,
      },
    });

    return NextResponse.json(updatedStore);
  } catch (error) {
    console.error("UPDATE_STORE_IMAGE_ERROR", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
