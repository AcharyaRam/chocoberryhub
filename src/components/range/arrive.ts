import { onGlass, type Painter } from "@/components/opening/landing";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** A box is empty as its top comes into the window, and its dessert stands still from here on. */
const START = "top 100%";
const END = "top 46%";

/** How far above its place a dessert still is, in heights of its box, with so much of the way left to go. */
const above = (left: number) => 1.04 * left ** 1.35;

/**
 * How far over it is tipped, in degrees. It starts on its side, swings to the
 * other and comes to rest upright. Never upside down: it would spill.
 */
const swing = (left: number) => 100 * left ** 0.9 * Math.cos(Math.PI * 1.35 * (1 - left));

/**
 * The desserts tumble down into their boxes as the page is scrolled, and out of
 * them again on the way back. Nothing is ever seen outside its box. One box gets
 * the very glass that went under the chocolate at the end of the opening, which
 * also turns round as it comes down.
 */
export function arrive(section: HTMLElement) {
  const stops: (() => void)[] = [];
  const context = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-picture]").forEach((box) => {
      const picture = box.querySelector("img");
      if (!picture) return;
      const side = box.getBoundingClientRect().left + box.offsetWidth / 2 < section.offsetWidth / 2 - 1 ? 1 : -1;
      const follow = ({ progress }: ScrollTrigger) => {
        const left = 1 - progress;
        picture.style.rotate = `${(side * swing(left)).toFixed(2)}deg`;
        picture.style.translate = `0 ${(-above(left) * box.offsetHeight).toFixed(1)}px`;
        box.dataset.moving = String(progress > 0 && progress < 1);
      };
      ScrollTrigger.create({ trigger: box, start: START, end: END, onUpdate: follow, onRefresh: follow });
      const canvas = box.querySelector("canvas");
      if (canvas) stops.push(land(box, canvas));
    });
  }, section);
  return () => {
    stops.forEach((stop) => stop());
    context.revert();
    section.querySelectorAll<HTMLElement>("[data-moving]").forEach((box) => {
      delete box.dataset.moving;
      box.querySelector("img")?.removeAttribute("style");
    });
  };
}

function land(box: HTMLElement, canvas: HTMLCanvasElement) {
  let paint: Painter | null = null;
  let progress = 0;
  let drawn = -1;
  let request = 0;

  const draw = () => {
    request = 0;
    if (!paint) return;
    const left = 1 - progress;
    canvas.style.translate = `0 ${(-above(left) * box.offsetHeight).toFixed(1)}px`;
    // Above its box there is nothing to draw, and in its place it stands still.
    if (left === 1 || drawn === left) return;
    drawn = left;
    paint(canvas, -Math.PI * 2.2 * left ** 1.3, (swing(left) * Math.PI) / 180);
  };
  const ask = () => {
    request ||= requestAnimationFrame(draw);
  };
  const measure = () => {
    const wide = box.offsetHeight;
    const sharp = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(wide * sharp);
    canvas.style.width = canvas.style.height = `${wide}px`;
    canvas.style.margin = `${-wide / 2}px`;
    drawn = -1;
    ask();
  };
  const trigger = ScrollTrigger.create({
    trigger: box,
    start: START,
    end: END,
    onUpdate: (self) => {
      progress = self.progress;
      ask();
    },
    onRefresh: (self) => {
      progress = self.progress;
      measure();
    },
  });
  const stop = onGlass((now) => {
    paint = now;
    box.dataset.live = String(now !== null);
    drawn = -1;
    ask();
  });
  measure();
  return () => {
    stop();
    trigger.kill();
    cancelAnimationFrame(request);
    delete box.dataset.live;
  };
}
