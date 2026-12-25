"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** Monospace id with a one-click copy button (admin tables). */
export function CopyId({
  id,
  className,
  truncate = true,
}: {
  id: string;
  className?: string;
  truncate?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      toast.add({ title: "ID copied", description: id });
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.add({
        title: "Copy failed",
        description: "Your browser blocked clipboard access.",
        type: "error",
      });
    }
  };

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span
        className={cn(
          "font-mono text-xs text-muted-foreground",
          truncate && "max-w-[140px] truncate",
        )}
        title={id}
      >
        {id}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={copy}
        aria-label={`Copy ${id}`}
      >
        {copied ? <IconCheck size={12} /> : <IconCopy size={12} />}
      </Button>
    </span>
  );
}
