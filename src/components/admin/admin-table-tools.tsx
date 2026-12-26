"use client";

import { useState, type ReactNode } from "react";
import {
  IconEye,
  IconRefresh,
  IconSearch,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Search input + refresh button used on every admin table page. */
export function AdminToolbar({
  query,
  onQueryChange,
  onRefresh,
  placeholder = "Search…",
  children,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  placeholder?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-56 flex-1 space-y-1.5">
        <Label htmlFor="admin-search">Search</Label>
        <div className="relative">
          <IconSearch
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="admin-search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={placeholder}
            className="pl-9"
          />
        </div>
      </div>
      <Button type="button" variant="outline" onClick={onRefresh} className="gap-1.5">
        <IconRefresh size={15} /> Refresh
      </Button>
      {children}
    </div>
  );
}

/**
 * Eye-icon button that opens a dialog listing a row's relations
 * (e.g. a user's subscriptions, a subscription's payments).
 */
export function RelationDialog({
  title,
  description,
  children,
  label = "View relations",
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  label?: string;
  /** Extra classes for DialogContent (e.g. wider dialog). */
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title={label}
          />
        }
      >
        <IconEye size={16} />
      </DialogTrigger>
      <DialogContent className={cn("max-h-[88vh] overflow-y-auto sm:max-w-3xl", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <div className={cn("space-y-4 text-sm")}>{children}</div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Count badge like "3 📱" — shows a relation count with an icon and
 * opens a dialog listing every related record.
 */
export function CountDialogButton({
  count,
  icon,
  title,
  description,
  children,
  emptyText = "Nothing here yet.",
}: {
  count: number;
  icon: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  emptyText?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 tabular-nums"
            aria-label={`${title} (${count})`}
            title={title}
          />
        }
      >
        <span className="tabular-nums">{count}</span>
        {icon}
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <div className="space-y-4 text-sm">
          {count === 0 ? (
            <p className="text-muted-foreground">{emptyText}</p>
          ) : (
            children
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
