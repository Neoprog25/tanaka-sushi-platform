import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WorkerSidebar } from "@/components/worker/worker-sidebar";

export default async function WorkerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== "WORKER" && session.user.role !== "ADMIN")) {
    redirect("/auth/login");
  }

  // Resolve the worker's branch name for the sidebar header.
  let branchName: string | null = null;
  if (session.user.branchId) {
    const branch = await prisma.branch.findUnique({
      where: { id: session.user.branchId },
      select: { nameUz: true },
    });
    branchName = branch?.nameUz ?? null;
  }

  return (
    <div className="min-h-screen bg-[var(--panel-bg)] flex">
      <WorkerSidebar user={session.user} branchName={branchName} />
      <main id="main" className="flex-1 min-w-0 lg:ml-64">{children}</main>
    </div>
  );
}
