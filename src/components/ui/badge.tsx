"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type BadgeProps = {
  variant?: "default" | "success" | "warning" | "danger" | "neutral";
  children: React.ReactNode;
  className?: string;
};

const variantClass: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-slate-700/80 text-slate-200 ring-1 ring-slate-500/50",
  success: "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30",
  warning: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30",
  danger: "bg-red-500/20 text-red-200 ring-1 ring-red-400/30",
  neutral: "bg-slate-600/50 text-slate-200 ring-1 ring-slate-500/30",
};

export function Badge({ variant = "default", className, children }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", variantClass[variant], className)}>
      {children}
    </span>
  );
}

