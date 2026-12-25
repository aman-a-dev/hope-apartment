import { requireAdmin } from "@/lib/session";
import { AdminShell } from "@/components/admin/admin-shell";

/** Protected admin area — requires ADMIN role (checked on server). */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        telegramUsername: user.telegramUsername,
      }}
    >
      {children}
    </AdminShell>
  );
}
