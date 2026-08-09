import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { itemId, answers } = await req.json();

    if (!itemId || !answers) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const item = await prisma.item.findUnique({ where: { id: itemId } });
    if (!item) {
      return NextResponse.json({ message: "Item not found" }, { status: 404 });
    }

    // Check if claim already exists
    const existingClaim = await prisma.claim.findFirst({
      where: { itemId, userId: session.user.id }
    });

    if (existingClaim) {
      return NextResponse.json({ message: "You have already submitted a claim for this item" }, { status: 400 });
    }

    const claim = await prisma.claim.create({
      data: {
        itemId,
        userId: session.user.id,
        answers,
        status: "PENDING"
      }
    });

    // Update item status
    await prisma.item.update({
      where: { id: itemId },
      data: { status: "CLAIM_PENDING" }
    });

    // Notify item owner
    await prisma.notification.create({
      data: {
        userId: item.userId,
        type: "CLAIM_RECEIVED",
        message: `New claim received for your item: ${item.name}. Please review the answers.`,
        link: `/dashboard`
      }
    });

    return NextResponse.json({ claim, message: "Claim submitted successfully" }, { status: 201 });
  } catch (error) {
    console.error("Claim submission error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
