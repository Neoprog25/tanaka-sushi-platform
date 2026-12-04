import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const branchId = searchParams.get("branchId") ?? undefined;
  const categoryId = searchParams.get("categoryId") ?? undefined;
  const search = searchParams.get("search")?.trim();

  const products = await prisma.product.findMany({
    where: {
      isDeleted: false,
      ...(categoryId ? { categoryId } : {}),
      // Search by name (UZ or RU), case-insensitive
      ...(search
        ? {
            OR: [
              { nameUz: { contains: search, mode: "insensitive" } },
              { nameRu: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      // Exclude products explicitly marked unavailable at this branch
      ...(branchId
        ? {
            NOT: {
              availability: {
                some: { branchId, isAvailable: false },
              },
            },
          }
        : {}),
    },
    include: {
      category: { select: { id: true, nameUz: true, nameRu: true, sortOrder: true } },
    },
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "asc" }],
  });

  return NextResponse.json(products);
}
