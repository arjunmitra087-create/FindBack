import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with Hackathon demo data...");

  // Create Users
  const password = await bcrypt.hash("password123", 10);
  
  const user1 = await prisma.user.upsert({
    where: { email: "alex@college.edu" },
    update: {},
    create: {
      name: "Alex Johnson",
      email: "alex@college.edu",
      password,
      phone: "555-0101",
    }
  });

  const user2 = await prisma.user.upsert({
    where: { email: "sarah@college.edu" },
    update: {},
    create: {
      name: "Sarah Williams",
      email: "sarah@college.edu",
      password,
      phone: "555-0202",
    }
  });

  const user3 = await prisma.user.upsert({
    where: { email: "admin@college.edu" },
    update: {},
    create: {
      name: "Campus Security",
      email: "admin@college.edu",
      password,
      role: "ADMIN",
    }
  });

  // Create Lost Items
  const lost1 = await prisma.item.create({
    data: {
      type: "LOST",
      name: "Black wireless headphones",
      category: "Electronics",
      brand: "Boat",
      color: "Black",
      description: "Lost my black boat headphones somewhere in the library yesterday afternoon.",
      location: "Library",
      date: new Date(),
      userId: user1.id,
      status: "OPEN"
    }
  });

  const lost2 = await prisma.item.create({
    data: {
      type: "LOST",
      name: "Student ID card",
      category: "ID Cards",
      description: "My student ID card for Sarah Williams.",
      location: "Cafeteria",
      date: new Date(),
      userId: user2.id,
      status: "OPEN"
    }
  });

  const lost3 = await prisma.item.create({
    data: {
      type: "LOST",
      name: "Laptop charger",
      category: "Electronics",
      brand: "Apple",
      color: "White",
      description: "MacBook charger left in Seminar Hall 3.",
      location: "Seminar Hall",
      date: new Date(),
      userId: user1.id,
      status: "OPEN"
    }
  });

  // Create Found Items
  const found1 = await prisma.item.create({
    data: {
      type: "FOUND",
      name: "Blue water bottle",
      category: "Accessories",
      color: "Blue",
      description: "Found a blue metal water bottle near the computers.",
      location: "Computer Lab",
      currentLocation: "Lab Assistant Desk",
      date: new Date(),
      userId: user2.id,
      status: "OPEN"
    }
  });

  const found2 = await prisma.item.create({
    data: {
      type: "FOUND",
      name: "Black wallet",
      category: "Wallets",
      color: "Black",
      description: "Found a black leather wallet on one of the tables.",
      location: "Cafeteria",
      currentLocation: "Lost & Found at Admin Block",
      date: new Date(),
      userId: user3.id,
      status: "OPEN"
    }
  });

  // Add a perfect match for the smart matching demo!
  const found3 = await prisma.item.create({
    data: {
      type: "FOUND",
      name: "Black wireless headphones",
      category: "Electronics",
      brand: "Boat",
      color: "Black",
      description: "Found some black wireless headphones lying on a desk in the library.",
      location: "Library",
      currentLocation: "Security Desk, Main Gate",
      date: new Date(),
      userId: user3.id,
      status: "OPEN"
    }
  });

  console.log("Seeding complete!");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
