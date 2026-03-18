import React from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { EducationCard } from "@/components/EducationCard";
import { educationSections } from "@/data/mockEducation";
import { Card } from "@/components/ui/card";

export default function LearnPage() {
  return (
    <div className="space-y-4">
      <SectionHeader
        title="Preparedness / Learn"
        subtitle="Simple guidance for families and communities."
      />

      <div className="space-y-5">
        {educationSections.map((section) => (
          <section key={section.id} className="space-y-3">
            <SectionHeader title={section.title} subtitle={undefined} />
            <div className="grid gap-3">
              {section.cards.map((c) => (
                <EducationCard key={c.id} heading={c.heading} bullets={c.bullets} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <Card className="rounded-2xl border-teal-400/20 bg-teal-500/10 ring-1 ring-teal-400/20">
        <div className="p-4">
          <div className="text-sm font-extrabold text-white">Need quick help?</div>
          <div className="mt-1 text-sm font-semibold text-slate-300">
            Check the <a href="/alerts" className="text-teal-300 hover:underline">Alerts</a> page for active warnings and suggested actions.
          </div>
        </div>
      </Card>
    </div>
  );
}

