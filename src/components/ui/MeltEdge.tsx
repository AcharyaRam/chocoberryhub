"use client";

import { useEffect, useRef, useState } from "react";
import { layDrips, outline, placeShine, smooth, type Drip } from "./drips";

type Props = {
  /** Colour of the section above. It melts over the section below. */
  color: string;
  /** A lighter tone of the same colour, for the shine. */
  gloss: string;
  /** Solid depth above the drips, in pixels. */
  band?: number;
  /** Longest drip on a wide screen, in pixels. */
  drop?: number;
  /** "corners" keeps the middle clear for a headline. */
  shape?: "even" | "corners";
  /** "load" pours when the page opens, "scroll" as the edge comes into view. */
  pour?: "load" | "scroll";
  seed?: number;
};

const POUR_SECONDS = 1.9;
const STIFFNESS = 85;
const DAMPING = 7;

/**
 * The signature section break: the section above melts over the one below.
 * Place it first inside a positioned section. It stretches with scrolling and
 * reaches toward the pointer. It holds still when animations are turned off.
 */
export function MeltEdge({
  color,
  gloss,
  band = 24,
  drop = 200,
  shape = "even",
  pour = "scroll",
  seed = 7,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  /** When the pour began. Kept across resizes, so it only happens once. */
  const started = useRef(0);
  const [layout, setLayout] = useState<{ width: number; drips: Drip[] } | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      setLayout((old) =>
        old?.width === width ? old : { width, drips: layDrips({ width, seed, drop, shape }) },
      );
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [drop, seed, shape]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !layout) return;
    const { drips, width } = layout;
    const body = svg.querySelector("path");
    const shines = [...svg.querySelectorAll("line")];
    const stretch = drips.map(() => 0);
    const speed = drips.map(() => 0);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const draw = (poured: number) => {
      const lengths = drips.map((drip, i) => {
        const run = smooth((poured - drip.delay) / (1 - drip.delay));
        return Math.max(drip.r * 0.5, drip.rest * (0.12 + 0.88 * run) + stretch[i]);
      });
      body?.setAttribute("d", outline(drips, lengths, band, width));
      drips.forEach((drip, i) => {
        if (shines[i]) placeShine(shines[i], drip, lengths[i], band);
      });
    };

    if (still.matches) {
      draw(1);
      return;
    }

    let frame = 0;
    let last = 0;
    let scroll = window.scrollY;
    let velocity = 0;
    let poured = -1;
    let pointer: { x: number; y: number } | null = null;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
      last = now;
      started.current ||= now;

      const travelled = window.scrollY - scroll;
      scroll = window.scrollY;
      velocity += (travelled - velocity) * 0.25;

      const box = svg.getBoundingClientRect();
      const target =
        pour === "load"
          ? (now - started.current) / 1000 / POUR_SECONDS
          : (window.innerHeight * 0.95 - box.top) / (window.innerHeight * 0.75);
      const nextPoured = Math.min(1, Math.max(0, target));

      let moving = Math.abs(nextPoured - poured) > 0.0005;
      poured = nextPoured;

      drips.forEach((drip, i) => {
        let pull = Math.max(-0.5, Math.min(1, velocity / 45)) * 70 * drip.give;
        if (pointer) {
          const near = 1 - Math.abs(pointer.x - box.left - drip.x) / 110;
          const reach = pointer.y - box.top - band;
          if (near > 0 && reach > -40 && reach < drop + 160) pull += near * near * 58;
        }
        speed[i] += ((pull - stretch[i]) * STIFFNESS - speed[i] * DAMPING) * dt;
        stretch[i] += speed[i] * dt;
        if (Math.abs(speed[i]) > 0.4 || Math.abs(pull - stretch[i]) > 0.2) moving = true;
      });

      if (moving) draw(poured);
    };

    const onPointer = (event: PointerEvent) => {
      pointer = event.pointerType === "mouse" ? { x: event.clientX, y: event.clientY } : null;
    };

    draw(started.current && pour === "load" ? 1 : 0);
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      scroll = window.scrollY;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    visibility.observe(svg);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, [band, drop, layout, pour]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-px block w-full"
      style={{ height: band + drop * 1.15 + 150 }}
    >
      <rect width="100%" height={band} fill={color} />
      <path fill={color} />
      {layout?.drips.map((drip, i) => (
        <line
          key={i}
          stroke={gloss}
          strokeWidth={drip.r * 0.26}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
