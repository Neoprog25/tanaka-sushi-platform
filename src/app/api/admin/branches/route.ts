import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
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
  nameUz:          z.string().min(1),
  nameRu:          z.string().min(1),
  address:         z.string().min(1),
  phone:           z.string().min(1),
  latitude:        z.number(),
  longitude:       z.number(),
  deliveryRadiusKm:z.number().positive(),
  openTime:        z.string(),
  closeTime:       z.string(),
  isActive:        z.boolean(),
});

export async function GET() {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const branches = await prisma.branch.findMany({
    orderBy: { nameUz: "asc" },
    include: { _count: { select: { workers: true, orders: true } } },
  });

  return NextResponse.json(branches);
}

export async function POST(req: NextRequest) {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation error" }, { status: 400 });

  const branch = await prisma.branch.create({ data: parsed.data });
  return NextResponse.json(branch, { status: 201 });
}
