import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const select = { id: true, name: true, phone: true, email: true } as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select,
  });
  if (!user) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 404 });
  return NextResponse.json(user);
}

const schema = z.object({
  name: z.string().min(2, "Ism kamida 2 ta harf").max(60),
  phone: z
    .string()
    .regex(/^\+998\d{9}$/, "Telefon +998XXXXXXXXX formatida bo'lishi kerak")
    .optional()
    .nullable(),
});

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let data;
  try {
    data = schema.parse(await req.json());
  } catch (err) {
    const msg = err instanceof z.ZodError ? err.issues[0]?.message : "Noto'g'ri ma'lumotlar";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const updateData: { name: string; phone?: string } = { name: data.name };

  // Only touch phone when a valid one is supplied, so a blank field can't
  // accidentally wipe the user's login identifier.
  if (data.phone) {
    const taken = await prisma.user.findFirst({
      where: { phone: data.phone, NOT: { id: session.user.id } },
      select: { id: true },
    });
    if (taken) {
      return NextResponse.json({ error: "Bu telefon raqami band" }, { status: 409 });
    }
    updateData.phone = data.phone;
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: updateData,
    select,
  });
  return NextResponse.json(user);
}
