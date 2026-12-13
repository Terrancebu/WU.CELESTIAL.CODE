"use client";

import { useCallback, useEffect, useState } from "react";
import type { Feature } from "@/server/quota/store";

export interface QuotaState {
  status: "loading" | "ready" | "error" | "offline";
  features: Partial<Record<Feature, { remaining: number; limit: number }>>;
  resetLabel: string;
  reload: () => void;
}

/** 讀取本月剩餘次數（同時讓伺服器發出匿名裝置 cookie） */
export function useQuota(): QuotaState {
  const [state, setState] = useState<Omit<QuotaState, "reload">>({ status: "loading", features: {}, resetLabel: "" });
  const load = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setState((s) => ({ ...s, status: "offline" }));
      return;
    }
    try {
      const res = await fetch("/api/quota", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setState({ status: "ready", features: data.features, resetLabel: data.resetLabel });
    } catch {
      setState((s) => ({ ...s, status: navigator.onLine ? "error" : "offline" }));
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const on = () => load();
    window.addEventListener("online", on);
    return () => window.removeEventListener("online", on);
  }, [load]);
  return { ...state, reload: load };
}
