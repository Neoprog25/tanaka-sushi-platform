import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

async function guard() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") return null;
  return session;
}

const patchSchema = z.object({
  titleUz:      z.string().min(1).optional(),
  titleRu:      z.string().min(1).optional(),
  descriptionUz:z.string().optional().nullable(),
  descriptionRu:z.string().optional().nullable(),
  type:         z.enum(["PERCENT", "FREE_ITEM", "INFO"]).optional(),
  value:        z.string().optional().nullable(),
  icon:         z.string().optional().nullable(),
  colorTheme:   z.enum(["YELLOW", "TEAL", "PURPLE", "RED", "GREEN"]).optional(),
  isActive:     z.boolean().optional(),
  sortOrder:    z.number().int().optional(),
  startsAt:     z.string().optional().nullable(),
  endsAt:       z.string().optional().nullable(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation error" }, { status: 400 });

  const { startsAt, endsAt, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (startsAt !== undefined) data.startsAt = startsAt ? new Date(startsAt) : null;
  if (endsAt !== undefined) data.endsAt = endsAt ? new Date(endsAt) : null;

  const promo = await prisma.promotion.update({ where: { id }, data });
  return NextResponse.json(promo);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.promotion.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
