import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const schema = z.object({
  nameUz: z.string().min(1),
  nameRu: z.string().min(1),
  descriptionUz: z.string().optional().nullable(),
  descriptionRu: z.string().optional().nullable(),
  price: z.number().int().min(0),
  quantityPerSet: z.number().int().min(1).default(8),
  imageUrl: z.string().url().optional().nullable(),
  categoryId: z.string().min(1),
});

async function guard() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const products = await prisma.product.findMany({
    where: { isDeleted: false },
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "desc" }],
    include: { category: { select: { nameUz: true } } },
  });

  return NextResponse.json(products);
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: z.infer<typeof schema>;
  try { body = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Invalid data" }, { status: 400 }); }

  const product = await prisma.product.create({
    data: {
      nameUz: body.nameUz,
      nameRu: body.nameRu,
      descriptionUz: body.descriptionUz ?? null,
      descriptionRu: body.descriptionRu ?? null,
      price: body.price,
      quantityPerSet: body.quantityPerSet,
      imageUrl: body.imageUrl ?? null,
      categoryId: body.categoryId,
    },
    include: { category: { select: { nameUz: true } } },
  });

  return NextResponse.json(product, { status: 201 });
}
