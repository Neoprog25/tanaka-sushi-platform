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
  imageUrl:   z.string().url().optional(),
  titleUz:    z.string().optional().nullable(),
  titleRu:    z.string().optional().nullable(),
  subtitleUz: z.string().optional().nullable(),
  subtitleRu: z.string().optional().nullable(),
  ctaLink:    z.string().optional().nullable(),
  sortOrder:  z.number().int().optional(),
  isActive:   z.boolean().optional(),
  startsAt:   z.string().optional().nullable(),
  endsAt:     z.string().optional().nullable(),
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

  const banner = await prisma.banner.update({ where: { id }, data });
  return NextResponse.json(banner);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.banner.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
