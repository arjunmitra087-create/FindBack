import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { runSmartMatching } from "@/lib/matching";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    
    // Extract fields
    const type = formData.get("type") as string;
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const brand = formData.get("brand") as string;
    const color = formData.get("color") as string;
    const description = formData.get("description") as string;
    const location = formData.get("location") as string;
    const date = formData.get("date") as string;
    const time = formData.get("time") as string;
    const currentLocation = formData.get("currentLocation") as string;
    const image = formData.get("image") as File;
    
    let imageUrl = null;
    
    if (image && image.size > 0) {
      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const ext = path.extname(image.name) || '.jpg';
      const filename = `${uuidv4()}${ext}`;
      const uploadDir = path.join(process.cwd(), "public/uploads");
      
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      fs.writeFileSync(path.join(uploadDir, filename), buffer);
      imageUrl = `/uploads/${filename}`;
    }

    const item = await prisma.item.create({
      data: {
        type, // "LOST" or "FOUND"
        name,
        category,
        brand,
        color,
        description,
        location,
        date: new Date(date),
        time,
        currentLocation,
        imageUrl,
        userId: session.user.id,
      }
    });

    // Trigger Smart Matching System async (don't await it so we don't block response)
    runSmartMatching(item.id);

    return NextResponse.json({ item, message: "Item reported successfully" }, { status: 201 });
  } catch (error) {
    console.error("Item creation error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  
  const where: any = { status: "OPEN" };
  if (type) where.type = type;
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { brand: { contains: search } },
      { location: { contains: search } }
    ];
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true }
      }
    }
  });

  return NextResponse.json(items);
}
