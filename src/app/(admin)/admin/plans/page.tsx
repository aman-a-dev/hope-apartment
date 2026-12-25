"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCreditCard } from "@tabler/icons-react";
import { getAllPlans, togglePlanActive, updatePlanPrice } from "@/actions/admin";
import { AdminToolbar, RelationDialog } from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { formatETB } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllPlans>>[number];

export default function AdminPlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPlans();
      setPlans(data);
      setDrafts(
        Object.fromEntries(data.map((p) => [p.id, String(p.monthlyPrice.toNumber())])),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = plans.filter((p) =>
    `${p.label} ${p.apartment.name} ${p.termMonths}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const savePrice = async (plan: Row) => {
    setBusyId(plan.id);
    const result = await updatePlanPrice(plan.id, drafts[plan.id] ?? "");
    setBusyId(null);
    if (!result.ok) {
      toast.add({ title: "Could not save price", description: result.error, type: "error" });
      return;
    }
    toast.add({ title: "Price updated", description: `${plan.label} — existing subscribers keep their locked price.`, type: "success" });
    router.refresh();
    void load();
  };

  const toggleActive = async (plan: Row, next: boolean) => {
    setBusyId(plan.id);
    const result = await togglePlanActive(plan.id, next);
    setBusyId(null);
    if (!result.ok) {
      toast.add({ title: "Could not update plan", description: result.error, type: "error" });
      return;
    }
    toast.add({ title: next ? "Plan activated" : "Plan deactivated", description: plan.label, type: "success" });
    router.refresh();
    void load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Plans &amp; prices ({plans.length})
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit the monthly ETB price — total recomputes from the term.
          Existing subscribers are unaffected (their price is snapshotted).
        </p>
      </div>

      <AdminToolbar
        query={query}
        onQueryChange={setQuery}
        onRefresh={() => void load()}
        placeholder="Search plan or apartment…"
      />

      <Card>
        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconCreditCard />
                </EmptyMedia>
                <EmptyTitle>No plans found</EmptyTitle>
                <EmptyDescription>
                  Seed the catalogue first, then adjust prices here.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Monthly (ETB)</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <span className="font-medium">{plan.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {plan.apartment.name} · {Math.round(plan.termMonths / 12)} years ({plan.termMonths} mo)
                      </span>
                    </TableCell>
                    <TableCell>
                      <CopyId id={plan.id} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`price-${plan.id}`} className="sr-only">
                          Monthly price for {plan.label}
                        </Label>
                        <Input
                          id={`price-${plan.id}`}
                          inputMode="numeric"
                          value={drafts[plan.id] ?? ""}
                          onChange={(e) =>
                            setDrafts((d) => ({ ...d, [plan.id]: e.target.value }))
                          }
                          className="w-32 tabular-nums"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busyId === plan.id}
                          onClick={() => void savePrice(plan)}
                        >
                          {busyId === plan.id ? <Spinner /> : "Save"}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatETB(plan.totalPrice)}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <Switch
                          checked={plan.isActive}
                          disabled={busyId === plan.id}
                          onCheckedChange={(checked) =>
                            void toggleActive(plan, checked === true)
                          }
                          aria-label={`Activate ${plan.label}`}
                        />
                        <StatusBadge value={plan.isActive ? "ACTIVE" : "CANCELLED"} />
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <RelationDialog
                          title={plan.label}
                          description={`${plan.apartment.name} · ${formatETB(plan.monthlyPrice)}/month`}
                        >
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <p>Apartment: {plan.apartment.name} ({plan.apartment.code})</p>
                            <p>Term: {plan.termMonths} months</p>
                            <p>Total: {formatETB(plan.totalPrice)}</p>
                            <p>Plan ID: <span className="font-mono">{plan.id}</span></p>
                          </div>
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
