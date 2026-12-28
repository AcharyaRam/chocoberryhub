"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { tooWeakFor3D } from "@/lib/weak";
import type { Stage } from "./fruit/stage";
import css from "./look.module.css";
import still from "@/components/opening/pictures/berry.webp";
import stillSmall from "@/components/opening/pictures/berry-small.webp";
import wrap from "@/components/opening/pictures/wrap.webp";
import wrapSmall from "@/components/opening/pictures/wrap-small.webp";

/** On phones, twice the screen's own size is as sharp as the eye can see. */
const SIZES = "(max-aspect-ratio: 2/3) min(55vw, 25svh), min(47vw, 75svh)";
const SOURCES = `${stillSmall.src} ${stillSmall.width}w, ${still.src} ${still.width}w`;

/**
 * A photograph first, so there is always a strawberry at once. The live one is
 * built behind it in the same pose and takes over when it is ready. Reduced
 * motion, weak phones and browsers without 3D simply keep the photograph.
 */
export function LiveBerry() {
  preload(still.src, { as: "image", imageSrcSet: SOURCES, imageSizes: SIZES, fetchPriority: "high" });
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = box.current;
    const surface = canvas.current;
    if (!node || !surface) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let stage: Stage | null = null;
    let gone = false;
    let near = true;

    // As the page moves on, the fruit drops into the chocolate below it.
    let frame = 0;
    const follow = () => {
      frame = 0;
      const height = window.innerHeight;
      const fall = Math.min(1, Math.max(0, window.scrollY / height));
      node.style.setProperty("--fall", fall.toFixed(4));
      stage?.setFall(fall);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(follow);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      stage?.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    const seen = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      stage?.setVisible(near);
    });
    seen.observe(node);
    follow();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });

    const start = async () => {
      if (gone || tooWeakFor3D()) return;
      try {
        const { createStage } = await import("./fruit/stage");
        if (gone) return;
        const small = Math.min(window.innerWidth, window.innerHeight) < 600;
        const made = await createStage(surface, (small ? wrapSmall : wrap).src, () => setLive(false));
        if (gone) return made.dispose();
        stage = made;
        stage.setVisible(near);
        setLive(true);
      } catch {
        // No 3D here. The photograph stays.
      }
    };
    // The page and its photograph come first.
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    const begin = () => idle(() => void start());
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("load", begin);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      stage?.dispose();
    };
  }, []);

  return (
    <div ref={box} className={css.berry} data-live={live}>
      <div className={css.berryDrop}>
        <picture>
          <img
            src={still.src}
            srcSet={SOURCES}
            sizes={SIZES}
            width={still.width}
            height={still.height}
            alt="A fresh red strawberry"
            fetchPriority="high"
          />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
    </div>
  );
}
