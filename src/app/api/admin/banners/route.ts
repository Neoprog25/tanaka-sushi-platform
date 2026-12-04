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

const createSchema = z.object({
  imageUrl:   z.string().url(),
  titleUz:    z.string().optional(),
  titleRu:    z.string().optional(),
  subtitleUz: z.string().optional(),
  subtitleRu: z.string().optional(),
  ctaLink:    z.string().optional(),
  sortOrder:  z.number().int(),
  isActive:   z.boolean(),
  startsAt:   z.string().optional().nullable(),
  endsAt:     z.string().optional().nullable(),
});

export async function GET() {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(banners);
}

export async function POST(req: NextRequest) {
  const session = await guard();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation error" }, { status: 400 });

  const { startsAt, endsAt, ...rest } = parsed.data;
  const banner = await prisma.banner.create({
    data: {
      ...rest,
      startsAt: startsAt ? new Date(startsAt) : null,
      endsAt: endsAt ? new Date(endsAt) : null,
      createdById: session.user.id,
    },
  });

  return NextResponse.json(banner, { status: 201 });
}
