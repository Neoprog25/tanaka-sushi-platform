import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const now = new Date();
  const banners = await prisma.banner.findMany({
    where: {
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      imageUrl: true,
      titleUz: true,
      titleRu: true,
      subtitleUz: true,
      subtitleRu: true,
      ctaLink: true,
    },
  });
  return NextResponse.json(banners);
}
