// Seed data: one admin, two farmers with farms + products, one buyer.
import { PrismaClient, Role, ListingStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: { email: "admin@example.com", passwordHash: password, name: "Admin", role: Role.ADMIN },
  });

  const buyer = await prisma.user.upsert({
    where: { email: "buyer@example.com" },
    update: {},
    create: { email: "buyer@example.com", passwordHash: password, name: "Buyer", role: Role.BUYER },
  });

  const farmer1 = await prisma.user.upsert({
    where: { email: "farmer1@example.com" },
    update: {},
    create: { email: "farmer1@example.com", passwordHash: password, name: "Green Acres Farm", role: Role.FARMER },
  });
  const farmer2 = await prisma.user.upsert({
    where: { email: "farmer2@example.com" },
    update: {},
    create: { email: "farmer2@example.com", passwordHash: password, name: "Sun Valley Organics", role: Role.FARMER },
  });

  const farm1 = await prisma.farm.upsert({
    where: { ownerId: farmer1.id },
    update: {},
    create: {
      ownerId: farmer1.id,
      name: "Green Acres",
      description: "Family-run organic vegetable farm.",
      region: "North Valley",
      latitude: 40.7, longitude: -74.0,
      methods: ["organic", "regenerative"],
      isVerified: true,
    },
  });
  const farm2 = await prisma.farm.upsert({
    where: { ownerId: farmer2.id },
    update: {},
    create: {
      ownerId: farmer2.id,
      name: "Sun Valley Organics",
      description: "Certified organic fruits and honey.",
      region: "South Hills",
      latitude: 39.5, longitude: -75.5,
      methods: ["organic", "water-efficient"],
      isVerified: false,
    },
  });

  await prisma.product.createMany({
    data: [
      {
        farmId: farm1.id, name: "Organic Tomatoes", description: "Vine-ripened heirloom tomatoes.",
        category: "vegetables", price: 4.5, unit: "kg", stockQty: 100,
        sustainabilityTags: ["organic", "carbon-smart"], status: ListingStatus.ACTIVE,
      },
      {
        farmId: farm1.id, name: "Regenerative Grain Mix", description: "Milled from cover-cropped grains.",
        category: "grains", price: 7.0, unit: "kg", stockQty: 50,
        sustainabilityTags: ["organic", "water-efficient"], status: ListingStatus.ACTIVE,
      },
      {
        farmId: farm2.id, name: "Organic Apples", description: "Crisp, pesticide-free apples.",
        category: "fruits", price: 3.2, unit: "kg", stockQty: 200,
        sustainabilityTags: ["organic", "pesticide-free"], status: ListingStatus.ACTIVE,
      },
    ],
    skipDuplicates: true,
  });

  console.log({ admin: admin.email, buyer: buyer.email });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
