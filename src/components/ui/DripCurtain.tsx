"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { layDrips, outline, placeShine, smooth, type Drip } from "./drips";

export type Curtain = {
  /** 0 is clear, 1 covers everything. */
  draw: (progress: number) => void;
};

type Props = {
  ref: Ref<Curtain>;
  color: string;
  gloss: string;
  seed?: number;
  className?: string;
};

type Layout = { width: number; height: number; drips: Drip[] };

/** Chocolate that runs down over whatever is behind it. */
export function DripCurtain({ ref, color, gloss, seed = 12, className = "" }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const progressRef = useRef(0);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(entry.contentRect.height);
      if (!width) return;
      setLayout({ width, height, drips: layDrips({ width, seed, drop: 200, weight: 1.7 }) });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [seed]);

  const paint = (progress: number) => {
    const svg = svgRef.current;
    if (!svg || !layout) return;
    const { width, height, drips } = layout;
    svg.style.visibility = progress <= 0 ? "hidden" : "visible";
    if (progress <= 0) return;
    // The drips race ahead, and the solid part follows and swallows them.
    const band = -120 + (height + 180) * smooth((progress - 0.22) / 0.78);
    const lengths = drips.map((drip) => {
      const run = smooth((progress * 1.45 - drip.delay) / 0.95);
      const tip = -120 + (height + 260) * run * (0.72 + 0.28 * drip.give);
      return Math.max(drip.r * 0.6, tip - band);
    });
    svg.querySelector("path")?.setAttribute("d", outline(drips, lengths, band, width));
    svg.querySelectorAll("line").forEach((line, i) => {
      if (drips[i]) placeShine(line, drips[i], lengths[i], band);
    });
  };

  useImperativeHandle(ref, () => ({
    draw(progress) {
      progressRef.current = progress;
      paint(progress);
    },
  }));

  useEffect(() => paint(progressRef.current));

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
      style={{ visibility: "hidden" }}
    >
      <path fill={color} />
      {layout?.drips.map((drip, i) => (
        <line key={i} stroke={gloss} strokeWidth={drip.r * 0.24} strokeLinecap="round" />
      ))}
    </svg>
  );
}
