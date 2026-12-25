"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  IconArrowUpRight,
  IconDatabase,
} from "@tabler/icons-react";
import { getDatabaseOverview } from "@/actions/admin";
import { AdminToolbar } from "@/components/admin/admin-table-tools";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Overview = NonNullable<Awaited<ReturnType<typeof getDatabaseOverview>>>;

export default function AdminDatabasePage() {
  const [tables, setTables] = useState<Overview>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTables((await getDatabaseOverview()) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = tables.filter((t) =>
    `${t.label} ${t.table}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Database explorer</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every table in the database with live row counts. Open a table to
          browse, search and inspect its relations.
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load()}
        placeholder="Search tables…"
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((table) => (
            <Card key={table.table}>
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5 font-mono normal-case tracking-normal">
                  <IconDatabase size={14} /> {table.table}
                </CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {(table.count ?? 0).toLocaleString("en-US")}
                  <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                    rows
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{table.label}</p>
                <Link
                  href={table.href}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3 gap-1.5 rounded-full")}
                >
                  Open table <IconArrowUpRight size={14} />
                </Link>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">No tables match your search.</p>
          ) : null}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Schema map</CardTitle>
          <CardDescription>
            user → subscriptions → installments / payments → notifications ·
            apartment → plans → subscriptions
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">User</strong> signs in with
            Telegram and holds <strong className="text-foreground">Subscriptions</strong>.
            Each subscription snapshots a{" "}
            <strong className="text-foreground">Plan</strong> price from an{" "}
            <strong className="text-foreground">Apartment</strong>, bills
            monthly <strong className="text-foreground">Installments</strong>,
            and records verified{" "}
            <strong className="text-foreground">Payments</strong> (unique by
            receipt URL).{" "}
            <strong className="text-foreground">Notifications</strong> link
            user + subscription + payment and are delivered via Telegram.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
