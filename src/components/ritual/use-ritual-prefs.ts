"use client";

import { useEffect, useState } from "react";

/** 儀式偏好：略過動畫、音效（預設關閉），存在本機 */
export function useRitualPrefs() {
  const [reduced, setReduced] = useState(false);
  const [skip, setSkip] = useState(false);
  const [sound, setSound] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSkip(localStorage.getItem("wu:skip-anim") === "1");
    setSound(localStorage.getItem("wu:sound") === "1");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return {
    skipAnim: skip || reduced,
    reduced,
    skip,
    sound,
    setSkip: (v: boolean) => {
      setSkip(v);
      localStorage.setItem("wu:skip-anim", v ? "1" : "0");
    },
    setSound: (v: boolean) => {
      setSound(v);
      localStorage.setItem("wu:sound", v ? "1" : "0");
    },
  };
}

let ctx: AudioContext | null = null;
/** 木頭碰撞聲：用 WebAudio 合成，不載入音檔 */
export function knock(times = 1) {
  try {
    ctx ??= new AudioContext();
    for (let i = 0; i < times; i++) {
      const t = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520 + Math.random() * 180, t);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    }
  } catch {}
}

/** 搖手機觸發（選用）：先由按鈕要求感應器權限 */
export function useShake(enabled: boolean, onShake: () => void) {
  useEffect(() => {
    if (!enabled) return;
    let last = 0;
    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.abs(a.x ?? 0) + Math.abs(a.y ?? 0) + Math.abs(a.z ?? 0);
      const now = Date.now();
      if (mag > 35 && now - last > 1500) {
        last = now;
        onShake();
      }
    };
    window.addEventListener("devicemotion", handler);
    return () => window.removeEventListener("devicemotion", handler);
  }, [enabled, onShake]);
}

export async function requestMotionPermission(): Promise<"granted" | "denied" | "unsupported"> {
  if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) return "unsupported";
  const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<"granted" | "denied"> };
  if (typeof DME.requestPermission === "function") {
    try {
      return await DME.requestPermission();
    } catch {
      return "denied";
    }
  }
  return "granted";
}
