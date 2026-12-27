"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { registerScroll } from "@/lib/scroll";

/**
 * Smooths the mouse wheel. Phones keep their own natural scrolling, and with
 * animations turned off nothing is changed.
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: true, stopInertiaOnNavigate: true });
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    registerScroll(lenis);

    // Fonts arriving or a longer dessert name change the page height, and every
    // scroll position worked out earlier would be off.
    let height = document.body.offsetHeight;
    let timer = 0;
    const remeasure = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    remeasure.observe(document.body);
    return () => {
      remeasure.disconnect();
      window.clearTimeout(timer);
      registerScroll(null);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
