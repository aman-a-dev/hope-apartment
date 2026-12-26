"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconBell,
  IconBrandTelegram,
  IconCalendar,
  IconClock,
  IconDeviceMobile,
  IconKey,
  IconMail,
  IconPhone,
  IconReceipt,
  IconSubscript,
  IconUser,
} from "@tabler/icons-react";
import { getAllUsers, searchUsers, setUserRole } from "@/actions/admin";
import {
  AdminToolbar,
  CountDialogButton,
  RelationDialog,
} from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress, ProgressValue } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { etbToNumber, formatDateTime, formatETB, humanizeEnum } from "@/lib/utils";
import type { UserModel as User } from "@/generated/prisma/models/User";

type AdminUserRow = User & {
  _count: {
    subscriptions: number;
    payments: number;
    sessions: number;
    accounts: number;
    notifications: number;
  };
  sessions: {
    id: string;
    expiresAt: Date | string;
    createdAt: Date | string;
    ipAddress: string | null;
    userAgent: string | null;
  }[];
  accounts: {
    id: string;
    providerId: string;
    accountId: string;
    createdAt: Date | string;
  }[];
  subscriptions: {
    id: string;
    status: string;
    monthsPaid: number;
    termMonths: number;
    createdAt: Date | string;
    plan: { label: string };
  }[];
  payments: {
    id: string;
    amount: unknown;
    status: string;
    createdAt: Date | string;
  }[];
  notifications: {
    id: string;
    title: string;
    type: string;
    sentAt: Date | string | null;
    failedAt: Date | string | null;
    createdAt: Date | string;
  }[];
};

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/* ── Relation dialog ──────────────────────────────────────────────────
   Rich overview of one user: identity header, at-a-glance relation
   counts, then tabbed lists (subscriptions / payments / notifications /
   sessions / accounts) rendered from the already-fetched relations. */

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <div className="truncate text-sm font-medium">{children}</div>
      </div>
    </div>
  );
}

function EmptyTab({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
      {text}
    </p>
  );
}

function TabCount({ count }: { count: number }) {
  return count > 0 ? (
    <Badge variant="secondary" className="tabular-nums">
      {count}
    </Badge>
  ) : null;
}

function UserRelationDialog({ user }: { user: AdminUserRow }) {
  const [now] = useState(() => Date.now());
  const paidTotal = user.payments.reduce(
    (sum, p) => sum + (p.status === "PAID" ? etbToNumber(p.amount as never) : 0),
    0,
  );
  const activeSub = user.subscriptions.find((s) => s.status === "ACTIVE");
  const lastSeen = user.sessions[0]?.createdAt;

  const stats = [
    { label: "Subscriptions", value: user._count.subscriptions, icon: <IconSubscript size={16} /> },
    { label: "Payments", value: user._count.payments, icon: <IconReceipt size={16} /> },
    { label: "Notifications", value: user._count.notifications, icon: <IconBell size={16} /> },
    { label: "Sessions", value: user._count.sessions, icon: <IconDeviceMobile size={16} /> },
    { label: "Accounts", value: user._count.accounts, icon: <IconKey size={16} /> },
  ];

  return (
    <RelationDialog
      title={user.name}
      description={`${user.email ?? "No email"} · Joined ${formatDateTime(user.createdAt)}`}
      label={`View ${user.name} details`}
    >
      {/* Identity header */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-muted/40 p-4">
        <Avatar size="lg">
          {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {user.telegramUsername ? `@${user.telegramUsername}` : "No Telegram username"}
            {user.email ? ` · ${user.email}` : ""}
          </p>
        </div>
        <StatusBadge value={user.role} />
      </div>

      {/* Contact / account details */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <DetailRow icon={<IconBrandTelegram size={15} />} label="Telegram ID">
          {user.telegramId ?? "—"}
        </DetailRow>
        <DetailRow icon={<IconPhone size={15} />} label="Phone">
          {user.telegramPhoneNumber ?? "—"}
        </DetailRow>
        <DetailRow icon={<IconMail size={15} />} label="Email verified">
          {user.emailVerified ? "Yes" : "No"}
        </DetailRow>
        <DetailRow icon={<IconCalendar size={15} />} label="Joined">
          {formatDateTime(user.createdAt)}
        </DetailRow>
        <DetailRow icon={<IconClock size={15} />} label="Last sign-in">
          {lastSeen ? formatDateTime(lastSeen) : "—"}
        </DetailRow>
        <DetailRow icon={<IconUser size={15} />} label="Active plan">
          {activeSub ? activeSub.plan.label : "None"}
        </DetailRow>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>User ID</span>
        <CopyId id={user.id} />
        {paidTotal > 0 ? (
          <span className="ml-auto tabular-nums">
            Total paid <span className="font-medium text-foreground">{formatETB(paidTotal)}</span>
          </span>
        ) : null}
      </div>

      {/* Relation counts */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-center"
          >
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {s.icon} {s.label}
            </p>
            <p className="mt-1 text-xl leading-none font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabbed relation lists */}
      <Tabs defaultValue="subscriptions">
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="subscriptions">
            <IconSubscript size={14} /> Subs <TabCount count={user._count.subscriptions} />
          </TabsTrigger>
          <TabsTrigger value="payments">
            <IconReceipt size={14} /> Payments <TabCount count={user._count.payments} />
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <IconBell size={14} /> Alerts <TabCount count={user._count.notifications} />
          </TabsTrigger>
          <TabsTrigger value="sessions">
            <IconDeviceMobile size={14} /> Sessions <TabCount count={user._count.sessions} />
          </TabsTrigger>
          <TabsTrigger value="accounts">
            <IconKey size={14} /> Accounts <TabCount count={user._count.accounts} />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subscriptions" className="pt-3">
          {user.subscriptions.length === 0 ? (
            <EmptyTab text="No subscriptions yet." />
          ) : (
            <ScrollArea className="max-h-64 pr-3">
              <ul className="divide-y divide-border">
                {user.subscriptions.map((s) => {
                  const pct = s.termMonths > 0 ? Math.min(100, Math.round((s.monthsPaid / s.termMonths) * 100)) : 0;
                  return (
                    <li key={s.id} className="space-y-1.5 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{s.plan.label}</span>
                        <StatusBadge value={s.status} />
                      </div>
                      <Progress value={pct}>
                        <ProgressValue>
                          {() => `${s.monthsPaid}/${s.termMonths} months · ${pct}%`}
                        </ProgressValue>
                      </Progress>
                      <p className="text-xs text-muted-foreground">
                        Started {formatDateTime(s.createdAt)} · <span className="font-mono">{s.id.slice(0, 12)}…</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="payments" className="pt-3">
          {user.payments.length === 0 ? (
            <EmptyTab text="No payments yet." />
          ) : (
            <ScrollArea className="max-h-64 pr-3">
              <ul className="divide-y divide-border">
                {user.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 py-2.5">
                    <span className="tabular-nums">
                      <span className="font-medium">{formatETB(etbToNumber(p.amount as never))}</span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDateTime(p.createdAt)} · <span className="font-mono">{p.id.slice(0, 12)}…</span>
                      </span>
                    </span>
                    <StatusBadge value={p.status} />
                  </li>
                ))}
              </ul>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="notifications" className="pt-3">
          {user.notifications.length === 0 ? (
            <EmptyTab text="No notifications sent to this user." />
          ) : (
            <ScrollArea className="max-h-64 pr-3">
              <ul className="divide-y divide-border">
                {user.notifications.map((n) => (
                  <li key={n.id} className="flex items-start justify-between gap-2 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{n.title}</span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDateTime(n.createdAt)} · {humanizeEnum(n.type)}
                      </span>
                    </span>
                    <StatusBadge
                      value={n.sentAt ? "SENT" : n.failedAt ? "FAILED" : "PENDING"}
                    />
                  </li>
                ))}
              </ul>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="sessions" className="pt-3">
          {user.sessions.length === 0 ? (
            <EmptyTab text="No sign-in sessions recorded." />
          ) : (
            <ScrollArea className="max-h-64 pr-3">
              <ul className="divide-y divide-border">
                {user.sessions.map((s) => {
                  const expired = new Date(s.expiresAt).getTime() < now;
                  return (
                    <li key={s.id} className="space-y-0.5 py-2.5 text-xs">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-mono">{s.id.slice(0, 12)}…</span>
                        <StatusBadge value={expired ? "EXPIRED" : "ACTIVE"} />
                      </p>
                      <p className="text-muted-foreground">
                        Created {formatDateTime(s.createdAt)} · Expires {formatDateTime(s.expiresAt)}
                        {s.ipAddress ? ` · IP ${s.ipAddress}` : ""}
                      </p>
                      {s.userAgent ? (
                        <p className="truncate text-muted-foreground">{s.userAgent}</p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="accounts" className="pt-3">
          {user.accounts.length === 0 ? (
            <EmptyTab text="No linked sign-in accounts." />
          ) : (
            <ScrollArea className="max-h-64 pr-3">
              <ul className="divide-y divide-border">
                {user.accounts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 py-2.5">
                    <span className="min-w-0">
                      <span className="font-medium">{humanizeEnum(a.providerId)}</span>
                      <span className="block truncate text-xs text-muted-foreground">{a.accountId}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      Linked {formatDateTime(a.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>
    </RelationDialog>
  );
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const data = q.trim() ? await searchUsers(q) : await getAllUsers();
      setUsers(data as unknown as AdminUserRow[]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data comes from the debounced effect below (query starts
  // empty, so the first run loads everything).

  useEffect(() => {
    const t = window.setTimeout(() => void load(query), 350);
    return () => window.clearTimeout(t);
  }, [query, load]);

  const toggleRole = async (user: AdminUserRow) => {
    const next = user.role === "ADMIN" ? "USER" : "ADMIN";
    setBusyId(user.id);
    const result = await setUserRole(user.id, next);
    setBusyId(null);
    if (!result.ok) {
      toast.add({ title: "Could not update role", description: result.error, type: "error" });
      return;
    }
    toast.add({
      title: next === "ADMIN" ? "User promoted to admin" : "Admin demoted to user",
      description: user.name,
      type: "success",
    });
    router.refresh();
    void load(query);
  };

  const heading = useMemo(
    () => `Users (${users.length})`,
    [users.length],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everyone who signed in with Telegram. Promote trusted accounts to
          ADMIN to unlock this panel for them.
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load(query)}
        placeholder="Search name, @username, email or ID…"
      />

      <Card>
        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconUser />
                </EmptyMedia>
                <EmptyTitle>No users found</EmptyTitle>
                <EmptyDescription>
                  Try a different search, or wait for the first Telegram
                  sign-ins.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Telegram</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Relations</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <span className="flex items-center gap-2.5">
                        <Avatar size="sm">
                          {user.image ? (
                            <AvatarImage src={user.image} alt={user.name} />
                          ) : null}
                          <AvatarFallback>{initials(user.name)}</AvatarFallback>
                        </Avatar>
                        <span>
                          <span className="block font-medium">{user.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {user.email ?? "—"}
                          </span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <CopyId id={user.id} />
                    </TableCell>
                    <TableCell>
                      {user.telegramUsername ? `@${user.telegramUsername}` : "—"}
                      {user.telegramId ? (
                        <span className="block text-xs text-muted-foreground">
                          ID {user.telegramId}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={user.role} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <CountDialogButton
                          count={user._count.sessions}
                          icon={<IconDeviceMobile size={14} />}
                          title={`Sessions — ${user.name}`}
                          description="Active sign-in sessions for this user."
                          emptyText="No sessions recorded."
                        >
                          <ul className="divide-y divide-border">
                            {user.sessions.map((s) => (
                              <li key={s.id} className="py-2.5 text-xs">
                                <span className="font-mono">{s.id.slice(0, 12)}…</span>{" "}
                                · Created {formatDateTime(s.createdAt)}
                                <span className="block text-muted-foreground">
                                  Expires {formatDateTime(s.expiresAt)}
                                  {s.ipAddress ? ` · IP ${s.ipAddress}` : ""}
                                </span>
                                {s.userAgent ? (
                                  <span className="block truncate text-muted-foreground">
                                    {s.userAgent}
                                  </span>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                        <CountDialogButton
                          count={user._count.accounts}
                          icon={<IconKey size={14} />}
                          title={`Accounts — ${user.name}`}
                          description="Linked sign-in providers."
                          emptyText="No linked accounts."
                        >
                          <ul className="divide-y divide-border">
                            {user.accounts.map((a) => (
                              <li key={a.id} className="py-2.5 text-xs">
                                <span className="font-medium">{a.providerId}</span> ·{" "}
                                {a.accountId}
                                <span className="block text-muted-foreground">
                                  Linked {formatDateTime(a.createdAt)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                        <CountDialogButton
                          count={user._count.subscriptions}
                          icon={<IconSubscript size={14} />}
                          title={`Subscriptions — ${user.name}`}
                          description="All subscriptions owned by this user."
                          emptyText="No subscriptions yet."
                        >
                          <ul className="divide-y divide-border">
                            {user.subscriptions.map((s) => (
                              <li
                                key={s.id}
                                className="flex items-center justify-between gap-2 py-2.5"
                              >
                                <span>
                                  <span className="font-medium">{s.plan.label}</span>
                                  <span className="block text-xs text-muted-foreground">
                                    {s.monthsPaid}/{s.termMonths} months ·{" "}
                                    {formatDateTime(s.createdAt)}
                                  </span>
                                </span>
                                <StatusBadge value={s.status} />
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                        <CountDialogButton
                          count={user._count.payments}
                          icon={<IconReceipt size={14} />}
                          title={`Payments — ${user.name}`}
                          description="All payments made by this user."
                          emptyText="No payments yet."
                        >
                          <ul className="divide-y divide-border">
                            {user.payments.map((p) => (
                              <li
                                key={p.id}
                                className="flex items-center justify-between gap-2 py-2.5"
                              >
                                <span className="tabular-nums">
                                  {formatETB(etbToNumber(p.amount as never))}
                                  <span className="block text-xs text-muted-foreground">
                                    {formatDateTime(p.createdAt)}
                                  </span>
                                </span>
                                <StatusBadge value={p.status} />
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                        <CountDialogButton
                          count={user._count.notifications}
                          icon={<IconBell size={14} />}
                          title={`Notifications — ${user.name}`}
                          description="Notifications sent to this user."
                          emptyText="No notifications yet."
                        >
                          <ul className="divide-y divide-border">
                            {user.notifications.map((n) => (
                              <li key={n.id} className="py-2.5">
                                <span className="font-medium">{n.title}</span>
                                <span className="block text-xs text-muted-foreground">
                                  {formatDateTime(n.createdAt)} ·{" "}
                                  {n.sentAt
                                    ? "Delivered to Telegram"
                                    : n.failedAt
                                      ? "Telegram delivery failed"
                                      : "Not sent"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </CountDialogButton>
                      </div>
                    </TableCell>
                    <TableCell>{formatDateTime(user.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <UserRelationDialog user={user} />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyId === user.id}
                          onClick={() => void toggleRole(user)}
                        >
                          {busyId === user.id ? (
                            <Spinner />
                          ) : user.role === "ADMIN" ? (
                            "Demote"
                          ) : (
                            "Make admin"
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
