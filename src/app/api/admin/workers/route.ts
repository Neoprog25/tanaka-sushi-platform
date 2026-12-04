import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const workerInclude = {
  branch: { select: { nameUz: true } },
  permissions: { select: { permission: true } },
} as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const workers = await prisma.user.findMany({
    where: { role: "WORKER" },
    orderBy: { createdAt: "desc" },
    include: workerInclude,
  });

  return NextResponse.json(workers);
}

const createSchema = z.object({
  name: z.string().min(2, "Ism kamida 2 ta harf"),
  phone: z.string().regex(/^\+998\d{9}$/, "Telefon +998XXXXXXXXX formatida bo'lishi kerak"),
  password: z.string().min(6, "Parol kamida 6 ta belgi"),
  branchId: z.string().min(1).nullish(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let data;
  try {
    data = createSchema.parse(await req.json());
  } catch (err) {
    const msg = err instanceof z.ZodError ? err.issues[0]?.message : "Noto'g'ri ma'lumotlar";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
  if (existing) {
    return NextResponse.json(
      { error: "Bu telefon raqami allaqachon ro'yxatdan o'tgan" },
      { status: 409 }
    );
  }

  if (data.branchId) {
    const branch = await prisma.branch.findUnique({ where: { id: data.branchId } });
    if (!branch) {
      return NextResponse.json({ error: "Filial topilmadi" }, { status: 400 });
    }
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const worker = await prisma.user.create({
    data: {
      name: data.name,
      phone: data.phone,
      passwordHash,
      role: "WORKER",
      branchId: data.branchId ?? null,
      isActive: true,
    },
    include: workerInclude,
  });

  return NextResponse.json(worker, { status: 201 });
}
