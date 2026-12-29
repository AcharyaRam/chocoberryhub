"use client";

import { useSyncExternalStore } from "react";
import { stall } from "@/data/stall";
import { duration, nightAt } from "./night";

/** Hours and minutes stay on one line. */
const time = (minutes: number) => duration(minutes).replaceAll(" ", "\u00a0");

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
      detail: `Until 3 AM. ${time(night.left)} to go.`,
    };
  }
  return {
    night,
    minute,
    headline: "Open at 10 PM.",
    detail: `Every night until 3 AM. That’s in ${time(night.wait)}.`,
  };
}
