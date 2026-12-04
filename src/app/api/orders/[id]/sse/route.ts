import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { addSSEClient, removeSSEClient } from "@/lib/sse";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    select: { userId: true, status: true },
  });

  if (!order) return new Response("Not found", { status: 404 });

  const isOwner = order.userId === session.user.id;
  const isStaff = session.user.role === "ADMIN" || session.user.role === "WORKER";
  if (!isOwner && !isStaff) return new Response("Forbidden", { status: 403 });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial status immediately
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "status", status: order.status })}\n\n`)
      );

      addSSEClient(params.id, controller);

      // Heartbeat every 25 s to keep the connection alive
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        } catch {
          clearInterval(heartbeat);
        }
      }, 25_000);

      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        removeSSEClient(params.id, controller);
        try { controller.close(); } catch { /* already closed */ }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
