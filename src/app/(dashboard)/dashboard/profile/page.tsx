import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata({
  title: "My profile",
  description: "Your Hope Apartments profile, Telegram account and contact details.",
  path: "/dashboard/profile",
});

import { IconShieldLock } from "@tabler/icons-react";
import { requireUser } from "@/lib/session";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default async function ProfilePage() {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";

  const rows: Array<[string, string]> = [
    ["Name", user.name],
    ["Email", user.email ?? "—"],
    ["Telegram username", user.telegramUsername ? `@${user.telegramUsername}` : "—"],
    ["Telegram ID", user.telegramId ?? "Not linked"],
    ["Phone", user.telegramPhoneNumber ?? "—"],
    ["Member since", formatDateTime(user.createdAt)],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your Telegram account details, as stored by Hope Apartments.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar size="lg" className="size-14">
              {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
              <AvatarFallback className="text-lg">{initials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="flex items-center gap-2">
                {user.name} <StatusBadge value={user.role} />
              </CardTitle>
              <CardDescription>
                {user.telegramUsername ? `@${user.telegramUsername} · ` : ""}
                {user.email}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-border">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {isAdmin ? (
            <Link
              href="/admin"
              className={cn(buttonVariants(), "mt-4 gap-2 rounded-full")}
            >
              <IconShieldLock size={15} /> Open admin panel
            </Link>
          ) : null}
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Payment and billing notifications are delivered to your linked
            Telegram account. To change your Telegram details, sign in again
            with the account you want to use.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
