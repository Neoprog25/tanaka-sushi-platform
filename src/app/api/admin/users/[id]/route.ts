import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const schema = z.object({
  role: z.enum(["CUSTOMER", "WORKER", "ADMIN"]).optional(),
  branchId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (params.id === session.user.id) {
    return NextResponse.json({ error: "O'zingizni o'zgartira olmaysiz" }, { status: 400 });
  }

  let body: z.infer<typeof schema>;
  try { body = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Invalid data" }, { status: 400 }); }

  const user = await prisma.user.update({
    where: { id: params.id },
    data: body,
    select: {
      id: true, name: true, phone: true, email: true,
      role: true, isActive: true, branchId: true,
      branch: { select: { nameUz: true } },
    },
  });

  return NextResponse.json(user);
}
