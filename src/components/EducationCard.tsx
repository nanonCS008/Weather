import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function EducationCard({
  heading,
  bullets,
}: {
  heading: string;
  bullets: string[];
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-extrabold">{heading}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
          {bullets.map((b, idx) => (
            <li key={idx} className="text-sm leading-relaxed text-slate-300">
              {b}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

