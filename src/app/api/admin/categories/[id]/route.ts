import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const schema = z.object({
  nameUz: z.string().min(1).optional(),
  nameRu: z.string().min(1).optional(),
  iconUrl: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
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

  const category = await prisma.category.update({
    where: { id: params.id },
    data: body,
    include: { _count: { select: { products: true } } },
  });

  return NextResponse.json(category);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  if (!(await guard())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const count = await prisma.product.count({
    where: { categoryId: params.id, isDeleted: false },
  });

  if (count > 0) {
    return NextResponse.json(
      { error: `Bu kategoriyada ${count} ta mahsulot bor. Avval ularni o'chiring.` },
      { status: 409 }
    );
  }

  await prisma.category.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
