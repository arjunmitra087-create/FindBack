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

    // Approve this claim
    await prisma.claim.update({
      where: { id: claimId },
      data: { status: "APPROVED" }
    });

    // Reject other pending claims for this item
    await prisma.claim.updateMany({
      where: { itemId: claim.item.id, id: { not: claimId }, status: "PENDING" },
      data: { status: "REJECTED" }
    });

    // Update item status
    await prisma.item.update({
      where: { id: claim.item.id },
      data: { status: "VERIFIED" }
    });

    // Notify claimant
    await prisma.notification.create({
      data: {
        userId: claim.userId,
        type: "CLAIM_APPROVED",
        message: `Your claim for ${claim.item.name} was APPROVED! The reporter's contact details are now visible in your dashboard.`,
        link: `/dashboard`
      }
    });

    // Note: Since we are using traditional form submission from dashboard, we should redirect back to dashboard
    // But since it's an API route POST, we can return a 302 redirect.
    return NextResponse.redirect(new URL("/dashboard", req.url), 303);
  } catch (error) {
    console.error("Claim approval error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
