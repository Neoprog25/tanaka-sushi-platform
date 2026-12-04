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
  titleUz:      z.string().min(1),
  titleRu:      z.string().min(1),
  descriptionUz:z.string().optional().nullable(),
  descriptionRu:z.string().optional().nullable(),
  type:         z.enum(["PERCENT", "FREE_ITEM", "INFO"]),
  value:        z.string().optional().nullable(),
  icon:         z.string().optional().nullable(),
  colorTheme:   z.enum(["YELLOW", "TEAL", "PURPLE", "RED", "GREEN"]),
  isActive:     z.boolean(),
  sortOrder:    z.number().int(),
  startsAt:     z.string().optional().nullable(),
  endsAt:       z.string().optional().nullable(),
});

export async function GET() {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const promotions = await prisma.promotion.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(promotions);
}

export async function POST(req: NextRequest) {
  const session = await guard();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation error" }, { status: 400 });

  const { startsAt, endsAt, ...rest } = parsed.data;
  const promo = await prisma.promotion.create({
    data: {
      ...rest,
      startsAt: startsAt ? new Date(startsAt) : null,
      endsAt: endsAt ? new Date(endsAt) : null,
      createdById: session.user.id,
    },
  });

  return NextResponse.json(promo, { status: 201 });
}
