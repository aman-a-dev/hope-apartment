"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IconBuildingSkyscraper, IconCreditCard, IconPencil } from "@tabler/icons-react";
import { getAllApartments, updateApartment } from "@/actions/admin";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { etbToNumber, formatETB } from "@/lib/utils";

type Row = Awaited<ReturnType<typeof getAllApartments>>[number];

function EditApartmentDialog({
  apartment,
  onSaved,
}: {
  apartment: Row;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(apartment.name);
  const [code, setCode] = useState(apartment.code);
  const [sizeSqm, setSizeSqm] = useState(
    apartment.sizeSqm != null ? String(apartment.sizeSqm) : "",
  );
  const [description, setDescription] = useState(apartment.description ?? "");
  const [imageUrl, setImageUrl] = useState(apartment.imageUrl ?? "");
  const [sortOrder, setSortOrder] = useState(String(apartment.sortOrder));
  const [isActive, setIsActive] = useState(apartment.isActive);

  const save = async () => {
    const size = sizeSqm.trim() === "" ? null : Number(sizeSqm);
    const sort = Number(sortOrder);
    if (!name.trim() || !code.trim() || !Number.isFinite(sort)) {
      toast.add({ title: "Check the fields", description: "Name, code and sort order are required.", type: "error" });
      return;
    }
    if (size !== null && (!Number.isFinite(size) || size <= 0)) {
      toast.add({ title: "Invalid size", description: "Size must be a positive number or empty.", type: "error" });
      return;
    }
    setSaving(true);
    const result = await updateApartment({
      id: apartment.id,
      name: name.trim(),
      code: code.trim(),
      sizeSqm: size,
      description: description.trim() === "" ? null : description.trim(),
      imageUrl: imageUrl.trim() === "" ? null : imageUrl.trim(),
      sortOrder: Math.trunc(sort),
      isActive,
    });
    setSaving(false);
    if (!result.ok) {
      toast.add({ title: "Could not save apartment", description: result.error, type: "error" });
      return;
    }
    toast.add({ title: "Apartment updated", description: name.trim(), type: "success" });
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
          <DialogTitle>Edit apartment</DialogTitle>
          <DialogDescription>
            Changes apply to the public catalogue immediately. Existing
            subscribers keep their snapshotted prices.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="apt-name">Name</Label>
              <Input id="apt-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apt-code">Code</Label>
              <Input id="apt-code" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="apt-size">Size (m²)</Label>
              <Input id="apt-size" inputMode="numeric" value={sizeSqm} onChange={(e) => setSizeSqm(e.target.value)} placeholder="e.g. 30" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="apt-sort">Sort order</Label>
              <Input id="apt-sort" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="apt-desc">Description</Label>
            <Textarea id="apt-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="apt-image">Image URL</Label>
            <Input id="apt-image" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={isActive} onCheckedChange={(v) => setIsActive(v === true)} />
            Active (visible on the public site)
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

export default function AdminApartmentsPage() {
  const router = useRouter();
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
                  <TableHead className="text-right">Actions</TableHead>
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
                    <TableCell>
                      <CountDialogButton
                        count={apt.plans.length}
                        icon={<IconCreditCard size={14} />}
                        title={`Plans — ${apt.name}`}
                        description={apt.description ?? undefined}
                        emptyText="No plans for this apartment yet."
                      >
                        <ul className="divide-y divide-border">
                          {apt.plans.map((plan) => (
                            <li key={plan.id} className="flex items-center justify-between py-2.5">
                              <span>
                                <span className="font-medium">{plan.label}</span>
                                <span className="block text-xs text-muted-foreground">
                                  {Math.round(plan.termMonths / 12)} years ·{" "}
                                  {formatETB(etbToNumber(plan.monthlyPrice))}/mo
                                </span>
                              </span>
                              <StatusBadge value={plan.isActive ? "ACTIVE" : "CANCELLED"} />
                            </li>
                          ))}
                        </ul>
                      </CountDialogButton>
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={apt.isActive ? "ACTIVE" : "CANCELLED"} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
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
                        <EditApartmentDialog
                          apartment={apt}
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
