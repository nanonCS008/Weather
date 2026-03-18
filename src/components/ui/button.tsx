"use client";

import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ring-offset-slate-900",
  {
    variants: {
      variant: {
        default: "bg-teal-500 text-slate-900 hover:bg-teal-400 focus-visible:ring-teal-400",
        secondary: "bg-slate-600/80 text-white hover:bg-slate-500 focus-visible:ring-slate-400",
        outline: "border border-white/20 bg-white/5 text-white hover:bg-white/10 focus-visible:ring-teal-400",
        ghost: "bg-transparent text-white hover:bg-white/10 focus-visible:ring-slate-400",
        danger: "bg-red-500 text-white hover:bg-red-400 focus-visible:ring-red-400",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4",
        lg: "h-12 px-6 text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

