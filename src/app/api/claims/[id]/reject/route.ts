import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const claimId = params.id;
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: { item: true }
    });

    if (!claim) {
      return NextResponse.json({ message: "Claim not found" }, { status: 404 });
    }

    if (claim.item.userId !== session.user.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    // Reject this claim
    await prisma.claim.update({
      where: { id: claimId },
      data: { status: "REJECTED" }
    });

    // Check if there are other pending claims
    const otherPending = await prisma.claim.count({
      where: { itemId: claim.item.id, status: "PENDING" }
    });

    // If no other pending claims, revert item to OPEN
    if (otherPending === 0) {
      await prisma.item.update({
        where: { id: claim.item.id },
        data: { status: "OPEN" }
      });
    }

    // Notify claimant
    await prisma.notification.create({
      data: {
        userId: claim.userId,
        type: "CLAIM_REJECTED",
        message: `Your claim for ${claim.item.name} was rejected.`,
      }
    });

    return NextResponse.redirect(new URL("/dashboard", req.url), 303);
  } catch (error) {
    console.error("Claim rejection error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
