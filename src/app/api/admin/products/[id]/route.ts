import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const schema = z.object({
  nameUz: z.string().min(1).optional(),
  nameRu: z.string().min(1).optional(),
  descriptionUz: z.string().optional().nullable(),
  descriptionRu: z.string().optional().nullable(),
  price: z.number().int().min(0).optional(),
  quantityPerSet: z.number().int().min(1).optional(),
  imageUrl: z.string().optional().nullable(),
  categoryId: z.string().min(1).optional(),
});

async function guard() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") return null;
  return session;
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: z.infer<typeof schema>;
  try { body = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Invalid data" }, { status: 400 }); }

  const product = await prisma.product.update({
    where: { id: params.id },
    data: body,
    include: { category: { select: { nameUz: true } } },
  });

  return NextResponse.json(product);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.product.update({
    where: { id: params.id },
    data: { isDeleted: true },
  });

  return NextResponse.json({ ok: true });
}
