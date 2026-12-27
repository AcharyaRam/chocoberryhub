"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { StoryScene } from "@/components/three/scene";
import { GLASS_STEPS } from "@/components/three/steps";
import { Button } from "@/components/ui/Button";
import { ChocolatePicker } from "@/components/ui/ChocolatePicker";
import { DippedStrawberry } from "@/components/ui/DippedStrawberry";
import { DripCurtain, type Curtain } from "@/components/ui/DripCurtain";
import { LayeredGlass } from "@/components/ui/LayeredGlass";
import { findLine, type Chocolate } from "@/data/menu";
import { reportLoaded } from "@/lib/intro";
import { openMenu } from "@/lib/panels";
import { tooWeakFor3D } from "@/lib/weak";
import { glideTo } from "@/lib/scroll";

/** Length of each chapter, in hundredths of a screen height. */
const DIP = 280;
const GLASS = 340;
const MELT = 110;
const TOTAL = DIP + GLASS + MELT;

type Coat = Extract<Chocolate, "milk" | "dark" | "white">;

const coats: { id: Coat; label: string; color: string }[] = [
  { id: "milk", label: "Milk", color: "var(--color-coat-milk)" },
  { id: "dark", label: "Dark", color: "var(--color-coat-dark)" },
  { id: "white", label: "White", color: "var(--color-coat-white)" },
];

/**
 * Asked for as soon as this file runs, without waiting for the page to wake up.
 * A weak phone never downloads it at all.
 */
const scenery =
  typeof window === "undefined" || tooWeakFor3D() ? null : import("@/components/three/scene");
// Whatever goes wrong is dealt with where it is used.
scenery?.catch(() => {});

const glassLine = findLine("strawberry-in-glass");

/** Each word arrives with the layer it describes. */
const wordTimes = [
  GLASS_STEPS.halves1[0] + 0.03,
  GLASS_STEPS.cream2[0] + 0.03,
  GLASS_STEPS.topping[0] + 0.05,
];

function actAt(story: number) {
  if (story < 0.15) return "hero";
  if (story < 0.82) return "dipping";
  if (story < 1.03) return "dipped";
  if (story < 1.1) return "between";
  if (story < 1.89) return "layers";
  return "served";
}

/**
 * Anything with `data-in` shows during those acts. What leaves goes quickly and
 * what arrives waits for it, so two headlines never sit on top of each other.
 */
const reveal =
  "opacity-0 transition-[opacity,translate,visibility] duration-150 ease-pour data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100 data-[shown=true]:delay-150 data-[shown=true]:duration-500";
/** For controls, which must also leave the tab order. */
const revealControl = `invisible data-[shown=true]:visible ${reveal}`;
const word = `block translate-y-[0.35em] ${reveal}`;

/**
 * The opening of the home page. One 3D scene stays on screen while scrolling
 * takes it from a fresh strawberry, through the dip, to a finished Strawberry
 * in Glass, and chocolate then runs down over everything.
 */
export function Story() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const curtainRef = useRef<Curtain>(null);
  const sceneRef = useRef<StoryScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [coat, setCoat] = useState<Coat>("milk");

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;
    gsap.registerPlugin(ScrollTrigger);
    let cancelled = false;
    let story = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Two pictures and a short scroll, when motion is unwanted or 3D is missing.
    let simple = still;

    const show = (act: string, words: number) => {
      if (track.dataset.act === act && track.dataset.words === String(words)) return;
      track.dataset.act = act;
      track.dataset.words = String(words);
      for (const part of track.querySelectorAll<HTMLElement>("[data-in]")) {
        const acts = part.dataset.in?.split(" ") ?? [];
        part.dataset.shown = String(acts.includes(act));
      }
      for (const part of track.querySelectorAll<HTMLElement>("[data-word]")) {
        part.dataset.shown = String(words >= Number(part.dataset.word));
      }
    };

    const follow = (progress: number) => {
      let melt = 0;
      if (simple) {
        story = progress < 0.5 ? 1 : 2;
      } else {
        const at = progress * TOTAL;
        story = at < DIP ? at / DIP : 1 + Math.min(1, (at - DIP) / GLASS);
        melt = Math.max(0, (at - DIP - GLASS) / MELT);
      }
      show(
        simple && progress < 0.5 ? "still" : actAt(story),
        wordTimes.filter((time) => story - 1 >= time).length,
      );
      track.dataset.ground = melt > 0.42 ? "chocolate" : "pink";
      track.dataset.pouring = String(melt > 0.04 && melt < 0.5);
      sceneRef.current?.setStory(story);
      curtainRef.current?.draw(melt);
    };

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => follow(self.progress),
      onRefresh: (self) => follow(self.progress),
    });
    follow(trigger.progress);

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      sceneRef.current?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sceneRef.current?.setVisible(visible);
    });
    visibility.observe(canvas);

    const giveUp = (error?: unknown) => {
      if (error) console.warn("3D is unavailable, showing the drawing instead.", error);
      if (cancelled) return;
      simple = true;
      track.dataset.simple = "true";
      flushSync(() => setState("failed"));
      track.dataset.act = "";
      ScrollTrigger.refresh();
      follow(trigger.progress);
      reportLoaded(1);
    };

    document.fonts.ready.then(() => reportLoaded(0.35));
    (scenery ?? Promise.reject())
      .then(async ({ createStoryScene }) => {
        reportLoaded(0.7);
        // Let the loader draw once before the heavy work begins.
        await new Promise((resolve) => setTimeout(resolve, 60));
        if (cancelled) return;
        const scene = createStoryScene(canvas, {
          chocolate: "milk",
          story,
          still,
          onLost: () => giveUp(),
        });
        sceneRef.current = scene;
        scene.setVisible(visible);
        reportLoaded(0.85);
        await scene.ready;
        if (cancelled) return;
        setState("ready");
        reportLoaded(1, scene.horizon());
      })
      .catch(giveUp);

    return () => {
      cancelled = true;
      trigger.kill();
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const choose = (next: Chocolate) => {
    const found = coats.find((option) => option.id === next);
    if (!found) return;
    setCoat(found.id);
    sceneRef.current?.setChocolate(found.id);
  };

  const dip = () => {
    const track = trackRef.current;
    if (!track) return;
    const room = track.offsetHeight - window.innerHeight;
    glideTo(track.offsetTop + room * ((DIP * 0.985) / TOTAL), 5.5);
  };

  const place = "gutter absolute inset-x-0 top-[calc(4.75rem+1svh)] beside:top-[22svh] shallow:top-[19svh]";

  return (
    <section
      ref={trackRef}
      data-ground="pink"
      data-bare=""
      data-act="hero"
      data-words="0"
      className="relative bg-pink motion-reduce:h-[220svh]! in-data-light:h-[220svh]! data-[simple=true]:h-[220svh]!"
      style={{ height: `${TOTAL + 100}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className={place}>
          <h1 className={`headline grid text-berry [--size:clamp(2.4rem,11.9vw,6rem)] beside:[--size:clamp(2.4rem,min(6.7vw,15svh),9rem)]`}>
            <span data-in="hero" data-shown="true" className={`col-start-1 row-start-1 -translate-y-8 ${reveal}`}>
              <span className="block">Real</span> Strawberries.
            </span>
            <span data-in="dipped still" className={`col-start-1 row-start-1 translate-y-8 ${reveal}`}>
              <span className="block">Real</span> Happiness.
            </span>
          </h1>
          <p data-in="hero" data-shown="true" className={`mt-3 max-w-[26ch] text-lg leading-snug font-medium text-balance sm:text-2xl beside:mt-5 shallow:mt-2 shallow:max-w-none shallow:text-lg ${reveal}`}>
            Fresh strawberries + rich chocolate = pure bliss.
          </p>
        </div>

        <h2 data-in="layers" className={`headline ${place} text-berry [--size:clamp(2rem,9.6vw,4.4rem)] beside:[--size:clamp(2rem,min(5.8vw,14svh),8rem)] ${reveal}`}>
          Layers of
          <span data-word="1" className={word}>
            Freshness,
          </span>
          <span data-word="2" className={word}>
            Richness
          </span>
          <span data-word="3" className={word}>
            &amp; Happiness
          </span>
        </h2>

        <h2 data-in="served" className={`headline ${place} text-berry [--size:clamp(2.4rem,11.4vw,5.6rem)] beside:[--size:clamp(2.2rem,min(6.4vw,13svh),8.6rem)] translate-y-6 ${reveal}`}>
          Strawberry
          <span className="block">in Glass</span>
        </h2>

        <canvas
          ref={canvasRef}
          role="img"
          aria-label="A strawberry is dipped in chocolate, then layered into a Strawberry in Glass dessert"
          className="pointer-events-none absolute inset-0 size-full transition-opacity duration-500 data-[state=failed]:hidden data-[state=loading]:opacity-0"
          data-state={state}
        />
        {/* What a weak phone sees while the scripts are still on their way. */}
        {state === "loading" && (
          <DippedStrawberry
            chocolate="milk"
            className="absolute inset-x-0 bottom-[16svh] mx-auto hidden h-[46svh] w-auto in-data-light:block beside:right-[12vw] beside:bottom-[12svh] beside:mr-0 beside:h-[66svh]"
          />
        )}
        {state === "failed" && (
          <>
            <DippedStrawberry
              data-in="still"
              chocolate={coat}
              className={`absolute inset-x-0 bottom-[16svh] mx-auto h-[46svh] w-auto beside:right-[12vw] beside:bottom-[12svh] beside:mr-0 beside:h-[66svh] ${reveal}`}
            />
            <LayeredGlass
              data-in="served"
              chocolate={coat}
              className={`absolute inset-x-0 bottom-[calc(11.5rem+3svh)] mx-auto h-[min(48svh,calc(100svh-24rem))] w-auto beside:right-[12vw] beside:bottom-[9svh] beside:mr-0 beside:h-[80svh] ${reveal}`}
            />
          </>
        )}

        <div data-in="hero" data-shown="true" className={`gutter absolute inset-x-0 bottom-6 flex flex-wrap justify-center gap-3 ${revealControl} beside:bottom-[7svh] beside:justify-start`}>
          <Button className="motion-reduce:hidden" onClick={dip}>
            Dip it
          </Button>
          <Button kind="quiet" className="bg-cream shadow-none!" onClick={openMenu}>
            See the menu
          </Button>
        </div>

        <fieldset data-in="dipped still" className={`gutter absolute inset-x-0 bottom-6 flex justify-center gap-2 sm:gap-3 ${revealControl} beside:bottom-[7svh] beside:justify-start`}>
          <legend className="sr-only">Chocolate for the dip</legend>
          {coats.map(({ id, label, color }) => (
            <label
              key={id}
              className="flex min-h-12 cursor-pointer items-center gap-1.5 rounded-full bg-cream py-2 pr-3 pl-2 text-base font-medium min-[360px]:gap-2.5 min-[360px]:pr-4 min-[360px]:pl-2.5 min-[360px]:text-lg has-checked:bg-pink has-checked:font-extrabold [[data-simple=true]_&]:has-checked:bg-berry [[data-simple=true]_&]:has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-cream sm:pr-5"
            >
              <input
                type="radio"
                name="dip-chocolate"
                value={id}
                checked={coat === id}
                onChange={() => choose(id)}
                className="sr-only"
              />
              <span aria-hidden="true" className="size-6 rounded-full min-[360px]:size-7" style={{ background: color }} />
              {label}
            </label>
          ))}
        </fieldset>

        <div data-in="served" className={`gutter absolute inset-x-0 bottom-5 translate-y-6 ${revealControl} beside:bottom-[9svh] shallow:bottom-3 beside:w-[calc(min(30rem,42vw)+2*clamp(1.25rem,3.2vw,4rem))]`}>
          <ChocolatePicker line={glassLine} value={coat} onChange={choose} compact />
        </div>

        <DripCurtain
          ref={curtainRef}
          color="var(--color-chocolate)"
          gloss="var(--color-coat-milk)"
          seed={12}
        />
      </div>
    </section>
  );
}
