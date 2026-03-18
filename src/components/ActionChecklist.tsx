import React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ActionChecklist({
  title,
  actions,
  className,
}: {
  title?: string;
  actions: string[];
  className?: string;
}) {
  return (
    <Card className={cn(className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title ?? "Recommended Actions"}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {actions.map((a, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span
                className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-teal-500/20 ring-1 ring-teal-400/30"
                aria-hidden="true"
              >
                <span className="text-sm font-extrabold text-teal-200">{idx + 1}</span>
              </span>
              <span className="text-sm leading-relaxed text-slate-200">{a}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

