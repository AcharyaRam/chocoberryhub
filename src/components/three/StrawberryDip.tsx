"use client";

import { useEffect, useRef, useState } from "react";
import { DippedStrawberry } from "@/components/ui/DippedStrawberry";
import type { DipChocolate, DipScene } from "./scene";

const choices: { id: DipChocolate; label: string; color: string }[] = [
  { id: "milk", label: "Milk", color: "var(--color-coat-milk)" },
  { id: "dark", label: "Dark", color: "var(--color-coat-dark)" },
  { id: "white", label: "White", color: "var(--color-coat-white)" },
];

/**
 * Scroll to dip the strawberry. The 3D code is only downloaded here, after the
 * page has appeared. With animations turned off it is one still picture, and
 * if 3D is unavailable the flat drawing takes its place.
 */
export function StrawberryDip() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<DipScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [chocolate, setChocolate] = useState<DipChocolate>("milk");

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;
    let cancelled = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const read = () => {
      const box = track.getBoundingClientRect();
      const room = box.height - window.innerHeight;
      const progress = room > 0 ? Math.min(1, Math.max(0, -box.top / room)) : 1;
      track.dataset.stage =
        still || progress > 0.8 ? "after" : progress < 0.17 ? "before" : "dipping";
      return progress;
    };
    const onScroll = () => sceneRef.current?.setProgress(read());
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      sceneRef.current?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sceneRef.current?.setVisible(visible);
    });

    read();
    visibility.observe(canvas);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });

    import("./scene")
      .then(({ createDipScene }) => {
        if (cancelled) return;
        const scene = createDipScene(canvas, {
          chocolate: "milk",
          progress: read(),
          still,
          onReady: () => setState("ready"),
          onLost: () => setState("failed"),
        });
        sceneRef.current = scene;
        scene.setVisible(visible);
      })
      .catch((error: unknown) => {
        console.warn("3D strawberry unavailable, showing the drawing instead.", error);
        if (!cancelled) setState("failed");
      });

    return () => {
      cancelled = true;
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const choose = (next: DipChocolate) => {
    setChocolate(next);
    sceneRef.current?.setChocolate(next);
  };

  return (
    <section
      ref={trackRef}
      data-ground="pink"
      data-stage="before"
      className="group/dip relative h-[420svh] bg-pink motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <h1 className="headline gutter absolute inset-x-0 top-[7svh] grid text-berry [--size:clamp(2.4rem,11.9vw,6rem)] [@media(min-aspect-ratio:5/4)]:top-[24svh] [@media(min-aspect-ratio:5/4)]:[--size:clamp(2.4rem,6.7vw,9rem)]">
          <span className="col-start-1 row-start-1 -translate-y-8 opacity-0 transition-[opacity,translate] duration-500 ease-pour group-data-[stage=before]/dip:translate-y-0 group-data-[stage=before]/dip:opacity-100">
            <span className="block">Real</span> Strawberries.
          </span>
          <span className="col-start-1 row-start-1 translate-y-8 opacity-0 transition-[opacity,translate] duration-500 ease-pour group-data-[stage=after]/dip:translate-y-0 group-data-[stage=after]/dip:opacity-100">
            <span className="block">Real</span> Happiness.
          </span>
        </h1>

        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A strawberry being dipped in chocolate"
          className="absolute inset-0 size-full transition-opacity duration-700 data-[state=failed]:hidden data-[state=loading]:opacity-0"
          data-state={state}
        />
        {state === "failed" && (
          <div className="absolute inset-x-0 bottom-[14svh] mx-auto h-[52svh] w-fit [@media(min-aspect-ratio:5/4)]:mr-[14vw]">
            <DippedStrawberry chocolate={chocolate} className="h-full w-auto" />
          </div>
        )}

        <fieldset className="gutter absolute inset-x-0 bottom-6 flex justify-center gap-2 sm:gap-3 [@media(min-aspect-ratio:5/4)]:justify-start">
          <legend className="sr-only">Chocolate for the dip</legend>
          {choices.map(({ id, label, color }) => (
            <label
              key={id}
              className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full bg-cream py-2 pr-4 pl-2.5 sm:pr-5 text-lg font-medium has-checked:bg-pink has-checked:font-extrabold has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-cream"
            >
              <input
                type="radio"
                name="dip-chocolate"
                value={id}
                checked={chocolate === id}
                onChange={() => choose(id)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="size-7 rounded-full"
                style={{ background: color }}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
