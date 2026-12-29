import { lightFor } from "@/lib/weak";
import type { Shape } from "./fruit/shape";
import wrap from "./pictures/wrap.webp";
import wrapSmall from "./pictures/wrap-small.webp";

/** Everything the 3D has to wait for: its code, the grown strawberry, and the picture of its skin. */
export type Parts = {
  code: Promise<typeof import("./scene/scene")>;
  shapes: Promise<Shape[]>;
  skin: Promise<ImageBitmap>;
};

function grow(small: boolean) {
  return new Promise<Shape[]>((done, failed) => {
    const worker = new Worker(new URL("./fruit/shape.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<Shape[]>) => {
      worker.terminate();
      done(data);
    };
    worker.onerror = () => {
      worker.terminate();
      failed(new Error("The strawberry could not be built"));
    };
    worker.postMessage(small);
  });
}

async function unwrap(url: string) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error("The strawberry's skin did not arrive");
  return createImageBitmap(await reply.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}

function gather(): Parts {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const parts = {
    code: import("./scene/scene"),
    shapes: grow(small),
    skin: unwrap((small ? wrapSmall : wrap).src),
  };
  // A failure is reported to whoever uses the parts, not to the console as well.
  for (const part of Object.values(parts)) part.catch(() => {});
  return parts;
}

/**
 * All three are asked for together, as soon as this file runs. One after
 * another, a slow phone waited more than a second longer.
 */
let waiting =
  typeof window !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !lightFor()
    ? gather()
    : null;

/** For a visitor who started with the pictures: behind everything the page itself needs, and all of it. */
export async function bringParts() {
  if (document.readyState !== "complete") await new Promise((done) => window.addEventListener("load", done, { once: true }));
  waiting ??= gather();
  await Promise.all(Object.values(waiting));
}

/** Each set is used once: the scene throws its parts away when the page is left. */
export function takeParts() {
  const parts = waiting ?? gather();
  waiting = null;
  return parts;
}
