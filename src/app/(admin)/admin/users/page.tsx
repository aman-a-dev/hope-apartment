"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconBell,
  IconDeviceMobile,
  IconKey,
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { etbToNumber, formatDateTime, formatETB } from "@/lib/utils";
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
                        <RelationDialog
                          title={user.name}
                          description={`${user.email ?? ""} · Joined ${formatDateTime(user.createdAt)}`}
                        >
                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-muted/60 p-3">
                              <p className="text-xs text-muted-foreground">Sessions</p>
                              <p className="mt-1 text-lg font-semibold tabular-nums">
                                {user._count.sessions}
                              </p>
                            </div>
                            <div className="rounded-xl bg-muted/60 p-3">
                              <p className="text-xs text-muted-foreground">Subscriptions</p>
                              <p className="mt-1 text-lg font-semibold tabular-nums">
                                {user._count.subscriptions}
                              </p>
                            </div>
                          </div>
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <p>Role: {user.role}</p>
                            <p>Telegram ID: {user.telegramId ?? "—"}</p>
                            <p>Phone: {user.telegramPhoneNumber ?? "—"}</p>
                            <p>
                              User ID:{" "}
                              <span className="font-mono">{user.id}</span>
                            </p>
                          </div>
                        </RelationDialog>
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
