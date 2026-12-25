import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { UserModel as User } from "@/generated/prisma/models/User";
import type { UserRole } from "@/generated/prisma/enums";

/**
 * Server-side session helpers (Better Auth + Prisma).
 *
 * `getCurrentUser` re-reads the user row from the database so `role`
 * and Telegram fields are always fresh — never trust client claims.
 */

export type CurrentUser = User;

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  return user ?? null;
}

/** For pages/actions that require sign-in. Redirects to home with a flag. */
export async function requireUser(
  redirectTo = "/?auth=required",
): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(redirectTo);
  return user;
}

/** For admin pages/actions. Throws a plain Error in actions; redirects in pages. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser("/admin?auth=required");
  if (user.role !== ("ADMIN" satisfies UserRole)) {
    redirect("/dashboard?forbidden=admin");
  }
  return user;
}

export function isAdmin(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "ADMIN";
}
