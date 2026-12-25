"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCreditCard, IconPencil, IconSubscript } from "@tabler/icons-react";
import { getAllPlans, togglePlanActive, updatePlan } from "@/actions/admin";
import {
  AdminToolbar,
  CountDialogButton,
  RelationDialog,
} from "@/components/admin/admin-table-tools";
import { CopyId } from "@/components/common/copy-id";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { etbToNumber, formatDateTime, formatETB, parseETBInput } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllPlans>>[number];

function EditPlanDialog({
  plan,
  onSaved,
}: {
  plan: Row;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [label, setLabel] = useState(plan.label);
  const [price, setPrice] = useState(String(etbToNumber(plan.monthlyPrice)));
  const [isActive, setIsActive] = useState(plan.isActive);

  const save = async () => {
    const monthly = parseETBInput(price);
    if (!label.trim() || monthly === null || monthly <= 0) {
      toast.add({ title: "Check the fields", description: "Enter a valid label and monthly price in ETB.", type: "error" });
      return;
    }
    setSaving(true);
    const result = await updatePlan({
      id: plan.id,
      label: label.trim(),
      monthlyPrice: monthly,
      isActive,
    });
    setSaving(false);
    if (!result.ok) {
      toast.add({ title: "Could not save plan", description: result.error, type: "error" });
      return;
    }
    toast.add({
      title: "Plan updated",
      description: `${label.trim()} — existing subscribers keep their locked price.`,
      type: "success",
    });
    setOpen(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm" className="gap-1.5">
            <IconPencil size={14} /> Edit
          </Button>
        }
      />
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit plan</DialogTitle>
          <DialogDescription>
            {plan.apartment.name} · {plan.termMonths} months ({Math.round(plan.termMonths / 12)} years).
            Total recomputes from the term. Existing subscribers keep
            their snapshotted price.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`plan-label-${plan.id}`}>Label</Label>
            <Input
              id={`plan-label-${plan.id}`}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`plan-price-${plan.id}`}>Monthly price (ETB)</Label>
            <Input
              id={`plan-price-${plan.id}`}
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="tabular-nums"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={isActive} onCheckedChange={(v) => setIsActive(v === true)} />
            Active (available for new subscriptions)
          </label>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="button" onClick={() => void save()} disabled={saving}>
            {saving ? <Spinner /> : null} Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPlans(await getAllPlans());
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
          Edit a plan&apos;s label, monthly ETB price or active state in
          the dialog — total recomputes from the term. Existing
          subscribers are unaffected (their price is snapshotted).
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
                  <TableHead>Subscriptions</TableHead>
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
                    <TableCell className="tabular-nums">
                      {formatETB(plan.monthlyPrice)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatETB(plan.totalPrice)}
                    </TableCell>
                    <TableCell>
                      <CountDialogButton
                        count={plan._count.subscriptions}
                        icon={<IconSubscript size={14} />}
                        title={`Subscriptions — ${plan.label}`}
                        description={`${plan.apartment.name} · ${formatETB(plan.monthlyPrice)}/month`}
                        emptyText="No subscriptions on this plan yet."
                      >
                        <ul className="divide-y divide-border">
                          {plan.subscriptions.map((s) => (
                            <li
                              key={s.id}
                              className="flex items-center justify-between gap-2 py-2.5"
                            >
                              <span>
                                <span className="font-medium">{s.user.name}</span>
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
                      <div className="flex items-center justify-end gap-1">
                        <RelationDialog
                          title={plan.label}
                          description={`${plan.apartment.name} · ${formatETB(plan.monthlyPrice)}/month`}
                        >
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <p>Apartment: {plan.apartment.name} ({plan.apartment.code})</p>
                            <p>Term: {plan.termMonths} months</p>
                            <p>Total: {formatETB(plan.totalPrice)}</p>
                            <p>Subscriptions: {plan._count.subscriptions}</p>
                            <p>Plan ID: <span className="font-mono">{plan.id}</span></p>
                          </div>
                        </RelationDialog>
                        <EditPlanDialog
                          plan={plan}
                          onSaved={() => {
                            router.refresh();
                            void load();
                          }}
                        />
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
