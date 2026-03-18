"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, Map as MapIcon, Home as HomeIcon, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const navItems: NavItem[] = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/reports", label: "Reports", icon: MessageSquare },
  { href: "/learn", label: "Learn", icon: BookOpen },
  { href: "/map", label: "Map", icon: MapIcon },
];

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-slate-900/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-xl items-center justify-between px-3 py-2">
        {navItems.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 transition-colors",
                isActive ? "text-teal-400" : "text-slate-400 hover:text-white"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className={cn("h-5 w-5", isActive ? "text-teal-400" : "text-slate-400")} />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

