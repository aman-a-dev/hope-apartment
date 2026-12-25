"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconBrandTelegram,
  IconLayoutDashboard,
  IconLogout,
  IconReceipt,
  IconShieldLock,
  IconSubscript,
} from "@tabler/icons-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient, useSession } from "@/lib/auth-client";
import { signInWithTelegram } from "@/components/auth/auth-dialoge";
import { cn } from "@/lib/utils";

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Navbar auth control.
 * Signed out -> "Sign in with Telegram" button.
 * Signed in  -> avatar dropdown (Dashboard, Subscriptions, Payments,
 * Admin panel only for ADMIN role, Sign out).
 */
export default function UserMenu({ className }: { className?: string }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
        telegramUsername?: string | null;
      }
    | undefined;

  if (isPending) {
    return (
      <span
        className={cn("inline-block size-9 animate-pulse rounded-full bg-muted", className)}
        aria-hidden
      />
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => void signInWithTelegram()}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90",
          className,
        )}
      >
        <IconBrandTelegram size={17} />
        <span className="hidden sm:inline">Sign in with Telegram</span>
        <span className="sm:hidden">Sign in</span>
      </button>
    );
  }

  const isAdmin = user.role === "ADMIN";

  const signOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className={cn(
          "inline-flex items-center gap-2 rounded-full p-0.5 outline-none transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <Avatar size="lg">
          {user.image ? <AvatarImage src={user.image} alt={user.name ?? "User"} /> : null}
          <AvatarFallback>{initials(user.name ?? "U")}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-1">
            <span className="flex items-center gap-2 font-medium text-foreground">
              {user.name}
              {isAdmin ? <Badge variant="secondary">Admin</Badge> : null}
            </span>
            <span className="block text-xs font-normal text-muted-foreground">
              {user.telegramUsername ? `@${user.telegramUsername}` : user.email}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuItem render={<Link href="/dashboard" />}>
            <IconLayoutDashboard /> Dashboard
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/dashboard/subscriptions" />}>
            <IconSubscript /> My subscriptions
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/dashboard/payments" />}>
            <IconReceipt /> Payments
          </DropdownMenuItem>
          {isAdmin ? (
            <DropdownMenuItem render={<Link href="/admin" />}>
              <IconShieldLock /> Admin panel
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={signOut}>
          <IconLogout /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}