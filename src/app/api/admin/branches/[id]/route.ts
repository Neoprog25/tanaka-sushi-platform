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
  nameUz:          z.string().min(1).optional(),
  nameRu:          z.string().min(1).optional(),
  address:         z.string().min(1).optional(),
  phone:           z.string().min(1).optional(),
  latitude:        z.number().optional(),
  longitude:       z.number().optional(),
  deliveryRadiusKm:z.number().positive().optional(),
  openTime:        z.string().optional(),
  closeTime:       z.string().optional(),
  isActive:        z.boolean().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation error" }, { status: 400 });

  const branch = await prisma.branch.update({ where: { id }, data: parsed.data });
  return NextResponse.json(branch);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await guard()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  const workerCount = await prisma.user.count({ where: { branchId: id } });
  if (workerCount > 0) {
    return NextResponse.json(
      { error: `Bu filialda ${workerCount} ta xodim bor. Avval ularni o'tkazing.` },
      { status: 409 }
    );
  }

  await prisma.branch.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
