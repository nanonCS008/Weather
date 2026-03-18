"use client";

import React from "react";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { active?: boolean }) {
  return (
    <div
      className={[
        "animate-pulse rounded-xl bg-slate-200/70",
        className ?? "",
      ].join(" ")}
      {...props}
    />
  );
}

