"use client";

import { useSyncExternalStore } from "react";
import { useStoreData } from "@/components/layout/StoreProvider";
import { duration, formatClockLabel, nightAt } from "./night";

/** Hours and minutes stay on one line. */
const time = (minutes: number) => duration(minutes).replaceAll(" ", "\u00a0");

function everySecond(update: () => void) {
  const timer = window.setInterval(update, 1000);
  return () => window.clearInterval(timer);
}

/** Whether the stall is open at this very minute, and how to say so. */
export function useNight() {
  const { settings } = useStoreData();
  const minute = useSyncExternalStore(
    everySecond,
    () => Math.floor(Date.now() / 60000),
    () => null,
  );
  const openMinutes = settings.openHour * 60 + settings.openMinute;
  const closeMinutes = settings.closeHour * 60 + settings.closeMinute;
  const openLabel = formatClockLabel(settings.openHour, settings.openMinute);
  const closeLabel = formatClockLabel(settings.closeHour, settings.closeMinute);
  const night = minute === null ? null : nightAt(minute, openMinutes, closeMinutes);

  if (settings.availabilityMode === "closed") {
    return {
      night: { open: false as const, wait: night && !night.open ? night.wait : 0 },
      minute,
      headline: "Closed right now.",
      detail: settings.closedNote || `${settings.hoursLabel}.`,
    };
  }

  if (settings.availabilityMode === "open") {
    const left = night && night.open ? night.left : 60;
    return {
      night: { open: true as const, elapsed: night && night.open ? night.elapsed : 0, left },
      minute,
      headline: "Open right now.",
      detail: `${settings.hoursLabel}.`,
    };
  }

  if (!night) return { night, minute, headline: `${settings.hoursLabel}.`, detail: "Every night." };
  if (night.open) {
    return {
      night,
      minute,
      headline: "Open right now.",
      detail: `Until ${closeLabel}. ${time(night.left)} to go.`,
    };
  }
  return {
    night,
    minute,
    headline: `Open at ${openLabel}.`,
    detail: `Every night until ${closeLabel}. That’s in ${time(night.wait)}.`,
  };
}
