"use client";

import * as React from "react";
import { ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "cn";

/**
 * Minimal shadcn-style chart helpers built on recharts.
 * (src/components/ui/chart.tsx was referenced by the spec but did not
 * exist in the project — this provides ChartContainer/ChartTooltip
 * with the same CSS-variable theming shadcn uses.)
 */

export type ChartConfig = Record<
  string,
  { label?: string; color?: string; icon?: React.ComponentType }
>;

function ChartContainer({
  config,
  className,
  children,
}: {
  config: ChartConfig;
  className?: string;
  children: React.ReactNode;
}) {
  const style = React.useMemo(() => {
    const vars: Record<string, string> = {};
    Object.entries(config).forEach(([key, value], index) => {
      if (value.color) vars[`--color-${key}`] = value.color;
      else vars[`--color-${key}`] = `var(--chart-${(index % 5) + 1})`;
    });
    return vars as React.CSSProperties;
  }, [config]);

  return (
    <div
      data-slot="chart"
      className={cn("flex aspect-video justify-center text-xs", className)}
      style={style}
    >
      <ResponsiveContainer width="100%" height="100%">
        {children as React.ReactElement}
      </ResponsiveContainer>
    </div>
  );
}

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

function ChartTooltipContent({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  formatter?: (value: number, name: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-popover-foreground shadow-md">
      {label ? <p className="mb-1 font-medium">{label}</p> : null}
      <div className="space-y-0.5">
        {payload.map((entry: TooltipEntry, i: number) => (
          <p key={`${entry.name}-${i}`} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ background: entry.color ?? "var(--primary)" }}
            />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-semibold tabular-nums">
              {formatter
                ? formatter(Number(entry.value ?? 0), String(entry.name ?? ""))
                : entry.value}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

export { ChartContainer, ChartTooltipContent, Tooltip as ChartTooltip };
