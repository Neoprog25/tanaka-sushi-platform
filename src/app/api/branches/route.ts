import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const branches = await prisma.branch.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      nameUz: true,
      nameRu: true,
      address: true,
      phone: true,
      latitude: true,
      longitude: true,
      deliveryRadiusKm: true,
      openTime: true,
      closeTime: true,
      isActive: true,
    },
  });
  return NextResponse.json(branches);
}
