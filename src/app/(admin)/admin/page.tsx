"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  IconBuildingSkyscraper,
  IconCreditCard,
  IconReceipt,
  IconSubscript,
  IconUser,
} from "@tabler/icons-react";
import { getAdminStats } from "@/actions/admin";
import { StatusBadge } from "@/components/common/status-badge";
import { AdminToolbar } from "@/components/admin/admin-table-tools";
import {
  ChartContainer,
  ChartTooltipContent,
  ChartTooltip,
} from "@/components/ui/chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatETB, humanizeEnum } from "@/lib/utils";

type Stats = Awaited<ReturnType<typeof getAdminStats>>;

const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export default function AdminHomePage() {
  const [stats, setStats] = useState<Stats>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setStats(await getAdminStats());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !stats) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (!stats) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconSubscript />
          </EmptyMedia>
          <EmptyTitle>Could not load statistics</EmptyTitle>
          <EmptyDescription>
            Check your connection and try refreshing.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const statusPie = Object.entries(stats.subscriptionsByStatus)
    .filter(([label]) => label.toLowerCase().includes(query.toLowerCase()))
    .map(([status, count]) => ({
      name: humanizeEnum(status),
      status,
      value: count,
    }));

  const cards = [
    { label: "Total users", value: String(stats.totalUsers), icon: IconUser },
    {
      label: "Verified revenue",
      value: formatETB(stats.totalRevenue),
      icon: IconCreditCard,
    },
    {
      label: "Active subscriptions",
      value: String(stats.activeSubscriptions),
      icon: IconSubscript,
    },
    {
      label: "Verified payments",
      value: String(stats.verifiedPayments),
      icon: IconReceipt,
    },
    {
      label: "Apartments / plans",
      value: `${stats.apartments} / ${stats.plans}`,
      icon: IconBuildingSkyscraper,
    },
    {
      label: "Pending first payment",
      value: String(stats.pendingSubscriptions),
      icon: IconSubscript,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hope Apartments at a glance — users, subscriptions and verified
          telebirr revenue.
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={load}
        placeholder="Filter subscription statuses…"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardHeader>
                <CardDescription className="flex items-center gap-1.5">
                  <Icon size={14} /> {card.label}
                </CardDescription>
                <CardTitle className="text-2xl tabular-nums">{card.value}</CardTitle>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue — last 30 days (ETB)</CardTitle>
            <CardDescription>Verified payments per day</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ revenue: { label: "Revenue", color: "var(--chart-1)" } }}
              className="aspect-auto h-72 w-full"
            >
              <BarChart data={stats.revenueByDay}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(v) => formatETB(v ?? 0)}
                    />
                  }
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subscriptions by status</CardTitle>
            <CardDescription>
              {statusPie.length === 0
                ? "No statuses match your filter"
                : "Distribution across all subscriptions"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {statusPie.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No subscriptions yet.
              </p>
            ) : (
              <>
                <ChartContainer
                  config={{ value: { label: "Subscriptions" } }}
                  className="aspect-auto h-56 w-full"
                >
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie
                      data={statusPie}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                    >
                      {statusPie.map((entry, i) => (
                        <Cell key={entry.status} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {statusPie.map((s) => (
                    <li key={s.status} className="flex items-center gap-2 text-sm">
                      <StatusBadge value={s.status} /> {s.value}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Subscriptions by plan</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.subscriptionsByPlan.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              No subscriptions yet — plans with subscribers will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.subscriptionsByPlan.map((row) => (
                <li key={row.name} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    <span className="font-medium">{row.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {row.apartment}
                    </span>
                  </span>
                  <span className="tabular-nums">{row.subscriptions}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
