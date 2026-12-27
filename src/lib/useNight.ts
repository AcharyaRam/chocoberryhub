"use client";

import { useSyncExternalStore } from "react";
import { stall } from "@/data/stall";
import { duration, nightAt } from "./night";

function everySecond(update: () => void) {
  const timer = window.setInterval(update, 1000);
  return () => window.clearInterval(timer);
}

/** Whether the stall is open at this very minute, and how to say so. */
export function useNight() {
  const minute = useSyncExternalStore(
    everySecond,
    () => Math.floor(Date.now() / 60000),
    () => null,
  );
  const night = minute === null ? null : nightAt(minute);
  if (!night) return { night, minute, headline: `${stall.hours}.`, detail: "Every night." };
  if (night.open) {
    return {
      night,
      minute,
      headline: "Open right now.",
      detail: `Until 3 AM. ${duration(night.left)} to go.`,
    };
  }
  return {
    night,
    minute,
    headline: "Open at 10 PM.",
    detail: `Every night until 3 AM. That’s in ${duration(night.wait)}.`,
  };
}
