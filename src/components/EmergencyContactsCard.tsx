import React from "react";
import type { EmergencyContact } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";

export function EmergencyContactsCard({ contacts }: { contacts: EmergencyContact[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-extrabold">Emergency contacts</CardTitle>
        <p className="mt-1 text-xs font-semibold text-slate-400">Quick tap to call</p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    {c.label}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white/90">{c.phone}</div>
                  <div className="mt-1 text-xs leading-relaxed text-slate-400">{c.description}</div>
                </div>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="shrink-0 rounded-xl border-white/20 bg-white/5 text-teal-300 hover:bg-white/10"
                >
                  <a href={`tel:${c.phone.replace(/\s/g, "")}`}>
                    <Phone className="h-4 w-4" />
                    <span className="sr-only">Call</span>
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

