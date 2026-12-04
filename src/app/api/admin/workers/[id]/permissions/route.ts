import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import type { Permission } from "@prisma/client";

const ALL_PERMISSIONS: Permission[] = [
  "VIEW_ORDERS",
  "UPDATE_ORDER_STATUS",
  "CREATE_PRODUCT",
  "EDIT_PRODUCT",
  "UPDATE_PRICE",
  "UPLOAD_IMAGE",
  "DELETE_PRODUCT",
  "MANAGE_PROMOS",
  "MANAGE_BANNERS",
];

const schema = z.object({
  permissions: z.array(z.enum([
    "VIEW_ORDERS",
    "UPDATE_ORDER_STATUS",
    "CREATE_PRODUCT",
    "EDIT_PRODUCT",
    "UPDATE_PRICE",
    "UPLOAD_IMAGE",
    "DELETE_PRODUCT",
    "MANAGE_PROMOS",
    "MANAGE_BANNERS",
  ])),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation error" }, { status: 400 });

  const toGrant = parsed.data.permissions as Permission[];
  const toRevoke = ALL_PERMISSIONS.filter((p) => !toGrant.includes(p));

  await prisma.$transaction([
    prisma.userPermission.deleteMany({ where: { userId: id, permission: { in: toRevoke } } }),
    ...toGrant.map((permission) =>
      prisma.userPermission.upsert({
        where: { userId_permission: { userId: id, permission } },
        create: { userId: id, permission, grantedBy: session.user.id },
        update: {},
      })
    ),
  ]);

  const updated = await prisma.user.findUnique({
    where: { id },
    include: {
      branch: { select: { nameUz: true } },
      permissions: { select: { permission: true } },
    },
  });

  return NextResponse.json(updated);
}
