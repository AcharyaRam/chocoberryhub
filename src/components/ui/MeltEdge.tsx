"use client";

import { useEffect, useRef, useState } from "react";

type Drip = {
  x: number;
  /** Radius of the round tip. */
  r: number;
  /** Length at rest, from the edge to the tip. */
  rest: number;
  /** When this drip starts to run, 0 to 0.5 of the pour. */
  delay: number;
  /** How strongly it reacts to scrolling. */
  give: number;
};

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

/** Small seeded random generator, so the edge is the same on every visit. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layDrips(width: number, seed: number, drop: number, shape: Props["shape"]) {
  const next = random(seed);
  const scale = Math.min(1.15, Math.max(0.6, width / 1300));
  const drips: Drip[] = [];
  let x = (next() * 30 - 10) * scale;
  while (x < width + 40) {
    const r = (13 + next() * 21) * scale;
    const fromCentre = Math.min(1, Math.abs((x + r) / width - 0.5) * 2);
    const length =
      shape === "corners"
        ? 0.1 + 0.9 * fromCentre ** 2.4 * (0.45 + 0.55 * next())
        : 0.12 + 0.88 * next() ** 1.7;
    drips.push({
      x: x + r,
      r,
      rest: Math.max(r * 0.9, length * drop * scale),
      delay: next() * 0.45,
      give: 0.5 + next(),
    });
    x += r * 2 + (30 + next() * 80) * scale;
  }
  return drips;
}

function smooth(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/** Outline of the melted edge for the given drip lengths. */
function outline(drips: Drip[], lengths: number[], band: number, width: number) {
  const n = (v: number) => v.toFixed(1);
  let d = `M-90 0V${band}`;
  let from = -90;
  drips.forEach(({ x, r }, i) => {
    const following = drips[i + 1];
    const to = following ? (x + r + following.x - following.r) / 2 : width + 90;
    const length = lengths[i];
    // Long drips thin out above the tip. Short ones stay a plain rounded bump.
    const neck = r * (1 - 0.28 * smooth(length / r / 3.2 - 0.25));
    const fillet = Math.min(length * 0.6, r * 1.5);
    const tip = band + length;
    const bulb = r * 1.12;
    const mid = (band + fillet + tip) / 2;
    d +=
      `C${n(from + (x - neck - from) * 0.55)} ${band} ${n(x - neck)} ${n(band + fillet * 0.15)} ${n(x - neck)} ${n(band + fillet)}` +
      `C${n(x - neck)} ${n(mid)} ${n(x - r)} ${n(mid)} ${n(x - r)} ${n(tip)}` +
      `C${n(x - r)} ${n(tip + bulb * 0.55)} ${n(x - r * 0.55)} ${n(tip + bulb)} ${n(x)} ${n(tip + bulb)}` +
      `C${n(x + r * 0.55)} ${n(tip + bulb)} ${n(x + r)} ${n(tip + bulb * 0.55)} ${n(x + r)} ${n(tip)}` +
      `C${n(x + r)} ${n(mid)} ${n(x + neck)} ${n(mid)} ${n(x + neck)} ${n(band + fillet)}` +
      `C${n(x + neck)} ${n(band + fillet * 0.15)} ${n(to - (to - x - neck) * 0.55)} ${band} ${n(to)} ${band}`;
    from = to;
  });
  return `${d}V0Z`;
}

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
        old?.width === width ? old : { width, drips: layDrips(width, seed, drop, shape) },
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
        const line = shines[i];
        if (!line) return;
        const long = lengths[i] > drip.r * 2.4;
        const x = String(drip.x - drip.r * 0.42);
        line.setAttribute("x1", x);
        line.setAttribute("x2", x);
        line.setAttribute("y1", String(band + lengths[i] - (long ? drip.r * 1.5 : drip.r * 0.1)));
        line.setAttribute("y2", String(band + lengths[i] + drip.r * 0.15));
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
