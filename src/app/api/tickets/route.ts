import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import * as z from "zod";

const createTicketSchema = z.object({
  title: z.string().min(5, "عنوان باید حداقل ۵ کاراکتر باشد."),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  message: z.string().min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد."),
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  try {
    const tickets = await prisma.ticket.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
    return NextResponse.json(tickets);
  } catch (error) {
    console.error("[USER_TICKETS_GET_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  try {
    const body = await request.json();
    const validation = createTicketSchema.safeParse(body);
    if (!validation.success) {
      return new NextResponse(validation.error.message, { status: 400 });
    }

    const { title, priority, message } = validation.data;

    const newTicket = await prisma.ticket.create({
      data: {
        title,
        priority,
        userId: session.user.id,
        messages: {
          create: [
            {
              content: message,
              senderId: session.user.id,
            },
          ],
        },
      },
    });

    return NextResponse.json(newTicket, { status: 201 });
  } catch (error) {
    console.error("[TICKET_POST_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
