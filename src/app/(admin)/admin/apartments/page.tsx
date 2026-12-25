"use client";

import { useCallback, useEffect, useState } from "react";
import { IconBuildingSkyscraper } from "@tabler/icons-react";
import { getAllApartments } from "@/actions/admin";
import { AdminToolbar, RelationDialog } from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatETB } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllApartments>>[number];

export default function AdminApartmentsPage() {
  const [apartments, setApartments] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setApartments(await getAllApartments());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = apartments.filter((a) =>
    `${a.name} ${a.code} ${a.sizeSqm ?? ""}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Apartments ({apartments.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The catalogue shown on the public site. Seed it with{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">npx prisma db seed</code>{" "}
          if it is empty.
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load()}
        placeholder="Search name, code or size…"
      />

      <Card>
        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconBuildingSkyscraper />
                </EmptyMedia>
                <EmptyTitle>No apartments found</EmptyTitle>
                <EmptyDescription>
                  {apartments.length === 0
                    ? "Run the seed script to load Mini / Meta / Medium / Mega with their plans."
                    : "Try a different search."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Apartment</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Plans</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Relations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell className="font-medium">{apt.name}</TableCell>
                    <TableCell>
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{apt.code}</code>
                    </TableCell>
                    <TableCell>
                      <CopyId id={apt.id} />
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {apt.sizeSqm ? `${apt.sizeSqm} m²` : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums">{apt.plans.length}</TableCell>
                    <TableCell>
                      <StatusBadge value={apt.isActive ? "ACTIVE" : "CANCELLED"} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <RelationDialog
                          title={apt.name}
                          description={apt.description ?? undefined}
                        >
                          <p className="text-xs text-muted-foreground">
                            Code <code className="font-mono">{apt.code}</code> · Sort{" "}
                            {apt.sortOrder}
                          </p>
                          <ul className="divide-y divide-border">
                            {apt.plans.map((plan) => (
                              <li key={plan.id} className="flex items-center justify-between py-2.5">
                                <span>
                                  <span className="font-medium">{plan.label}</span>
                                  <span className="block text-xs text-muted-foreground">
                                    {Math.round(plan.termMonths / 12)} years ·{" "}
                                    {formatETB(plan.monthlyPrice)}/mo
                                  </span>
                                </span>
                                <StatusBadge value={plan.isActive ? "ACTIVE" : "CANCELLED"} />
                              </li>
                            ))}
                          </ul>
                        </RelationDialog>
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
