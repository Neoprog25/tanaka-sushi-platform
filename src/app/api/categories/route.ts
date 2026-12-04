import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { isVisible: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      nameUz: true,
      nameRu: true,
      iconUrl: true,
      sortOrder: true,
    },
  });
  return NextResponse.json(categories);
}
