"use client";

import { useEffect } from "react";

/** How long the thread lasts behind the mouse, in milliseconds, and how thick it is at the mouse, in pixels. */
const LASTS = 420;
const THICK = 8;

type Point = { x: number; y: number; at: number; colour: string; starts: boolean };

/** Poured chocolate on the light grounds, vanilla on the dark ones: never the colour of the headlines. */
const LIGHT = "--color-vanilla";
const DARK = "--color-chocolate";
const dark = ["chocolate", "berry"];

function inkOver(target: Element | null) {
  for (let node = target; node; node = node.parentElement) {
    const ground = (node as HTMLElement).dataset?.ground;
    if (ground) return dark.includes(ground) ? LIGHT : DARK;
    // A pale picture in a dark section is pale.
    const { backgroundColor, backgroundClip } = getComputedStyle(node);
    // The names in the menu are letters cut out of a background: that is not what lies under them.
    if (backgroundClip.includes("text")) continue;
    const [, g, , solid = 1] = backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
    if (solid > 0.5) return g > 120 ? DARK : LIGHT;
  }
  return DARK;
}

/**
 * A thin thread that is poured after the mouse and melts away. Asked for by the
 * owner after palmo.co.in. Only for a real mouse: on phones and with reduced
 * motion nothing is made at all, and while the mouse rests nothing is drawn.
 */
export function Ribbon() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const brand = getComputedStyle(document.documentElement);
    let canvas: HTMLCanvasElement | undefined;
    let pen: CanvasRenderingContext2D | null = null;
    let points: Point[] = [];
    let frame = 0;
    let target: EventTarget | null = null;
    let colour = "";
    /** What was drawn last, so that only that has to be wiped. */
    let drawn: [number, number, number, number] | undefined;

    const fit = () => {
      if (!canvas || !pen) return;
      const sharp = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(window.innerWidth * sharp);
      canvas.height = Math.round(window.innerHeight * sharp);
      pen.scale(sharp, sharp);
      pen.lineCap = "round";
      drawn = undefined;
    };

    const draw = () => {
      if (!pen) return;
      if (drawn) pen.clearRect(...drawn);
      drawn = undefined;
      const now = performance.now();
      points = points.filter(({ at }) => now - at < LASTS);
      if (points.length < 2) {
        frame = 0;
        return;
      }
      const middle = (a: Point, b: Point) => [(a.x + b.x) / 2, (a.y + b.y) / 2] as const;
      for (let i = 1; i < points.length; i++) {
        const point = points[i];
        if (point.starts) continue;
        const before = points[i - 1];
        const next = points[i + 1];
        pen.strokeStyle = point.colour;
        pen.lineWidth = Math.max(0.3, THICK * (1 - (now - point.at) / LASTS) ** 1.4);
        pen.beginPath();
        // Through the middles, so that the corners between the points are round.
        if (before.starts || i === 1) pen.moveTo(before.x, before.y);
        else pen.moveTo(...middle(before, point));
        if (next && !next.starts) pen.quadraticCurveTo(point.x, point.y, ...middle(point, next));
        else pen.lineTo(point.x, point.y);
        pen.stroke();
      }
      const xs = points.map(({ x }) => x);
      const ys = points.map(({ y }) => y);
      const left = Math.min(...xs) - THICK;
      const top = Math.min(...ys) - THICK;
      drawn = [left, top, Math.max(...xs) + THICK - left, Math.max(...ys) + THICK - top];
      frame = requestAnimationFrame(draw);
    };

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");
        canvas.dataset.ribbon = "";
        canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none";
        pen = canvas.getContext("2d");
        fit();
      }
      // The menu and the order lie above everything on the page, so there it goes along.
      const home = (event.target instanceof Element && event.target.closest("dialog[open]")) || document.body;
      if (canvas.parentElement !== home) home.append(canvas);
      const last = points.at(-1);
      // Scrolling under a resting mouse also counts as moving for the browser.
      if (last && Math.hypot(last.x - event.clientX, last.y - event.clientY) < 2) return;
      if (event.target !== target || !colour) {
        target = event.target;
        colour = brand.getPropertyValue(inkOver(target instanceof Element ? target : null));
      }
      const at = performance.now();
      points.push({ x: event.clientX, y: event.clientY, at, colour, starts: !last || at - last.at > 120 });
      if (!frame) frame = requestAnimationFrame(draw);
    };
    // The opening changes colour under a mouse that stays on the same thing.
    const forget = () => {
      target = null;
    };

    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("scroll", forget, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("scroll", forget);
      window.removeEventListener("resize", fit);
      canvas?.remove();
    };
  }, []);

  return null;
}
