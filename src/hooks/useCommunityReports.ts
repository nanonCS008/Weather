"use client";

import { useCallback, useEffect, useState } from "react";
import type { CommunityReport } from "@/lib/types";
import { mockReports } from "@/data/mockReports";

const STORAGE_KEY = "ff_communityReports_v1";

export function useCommunityReports() {
  const [reports, setReports] = useState<CommunityReport[]>(mockReports);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setIsHydrated(true);
        return;
      }
      const parsed = JSON.parse(raw) as CommunityReport[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setReports(parsed);
      }
    } catch {
      // Demo mode: ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const persist = useCallback((next: CommunityReport[]) => {
    setReports(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const addReport = useCallback(
    (report: CommunityReport) => {
      persist([report, ...reports]);
    },
    [persist, reports]
  );

  return { reports, addReport, isHydrated };
}

