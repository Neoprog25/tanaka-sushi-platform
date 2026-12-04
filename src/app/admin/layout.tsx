import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  return (
    <div className="min-h-screen bg-[var(--panel-bg)] flex">
      <AdminSidebar user={session.user} />
      <main id="main" className="flex-1 min-w-0 lg:ml-64">{children}</main>
    </div>
  );
}
