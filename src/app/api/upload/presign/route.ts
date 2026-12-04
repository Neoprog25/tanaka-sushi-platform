import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPresignedUploadUrl, getPublicUrl } from "@/lib/s3";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_SIZE_MB = 5;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !process.env.AWS_S3_BUCKET_NAME) {
    return NextResponse.json({ error: "S3 sozlanmagan" }, { status: 503 });
  }

  const { filename, contentType, sizeBytes } = await req.json() as {
    filename: string;
    contentType: string;
    sizeBytes?: number;
  };

  if (!ALLOWED_TYPES.includes(contentType)) {
    return NextResponse.json({ error: "Faqat rasm fayllari qabul qilinadi (JPEG, PNG, WebP)" }, { status: 400 });
  }

  if (sizeBytes && sizeBytes > MAX_SIZE_MB * 1024 * 1024) {
    return NextResponse.json({ error: `Fayl hajmi ${MAX_SIZE_MB}MB dan oshmasligi kerak` }, { status: 400 });
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(ext) ? ext : "jpg";
  const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${safeExt}`;

  try {
    const uploadUrl = await getPresignedUploadUrl(key, contentType);
    const publicUrl = getPublicUrl(key);
    return NextResponse.json({ uploadUrl, publicUrl, key });
  } catch {
    return NextResponse.json({ error: "Presigned URL yaratishda xato" }, { status: 500 });
  }
}
