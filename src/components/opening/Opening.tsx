"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { StaticImageData } from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { preload } from "react-dom";
import { Arrow, Blot, Brush, Burst, Heart, LoopArrow, Underline } from "@/components/brand/Doodles";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { glideTo } from "@/lib/scroll";
import { startingPriceOfProduct } from "@/lib/store-types";
import { lightFor, trust } from "@/lib/weak";
import { bringParts, takeParts } from "./early";
import { reportOpening } from "./intro";
import { lendGlass } from "./landing";
import css from "./opening.module.css";
import cornerLeft from "./pictures/corner-left.webp";
import cornerLeftSmall from "./pictures/corner-left-small.webp";
import cornerRight from "./pictures/corner-right.webp";
import cornerRightSmall from "./pictures/corner-right-small.webp";
import still from "./pictures/berry.webp";
import stillSmall from "./pictures/berry-small.webp";
import type { OpeningScene, SpotName, Spots } from "./scene/scene";
import { PureLine } from "./PureLine";
import { glassPicture } from "./stills";
import { actAt, FACT_TIMES, filledAt, FLOOD, isBrown, LAYER_WORDS, LEAVE, LENGTH, part, POUR, RISE, TURN } from "./timeline";

/** On phones, twice the screen's own size is as sharp as the eye can see. */
const SIZES = "(max-aspect-ratio: 2/3) min(55vw, 25svh), min(47vw, 75svh)";
const SOURCES = `${stillSmall.src} ${stillSmall.width}w, ${still.src} ${still.width}w`;

const corner = (large: StaticImageData, small: StaticImageData) => ({
  sizes: "(max-aspect-ratio: 2/3) 44vw, min(33vw, 53svh)",
  srcSet: `${small.src} ${small.width}w, ${large.src} ${large.width}w`,
  src: large.src,
});

/** An empty box that tells the 3D where on the page to be. */
const Spot = ({ name }: { name: SpotName }) => (
  <div data-spot={name} className={`${css.spot} ${css[`${name}Spot`]}`} aria-hidden="true" />
);

function Word({ className }: { className: string }) {
  return (
    <span className={className}>
      <span className={css.straw}>Straw</span>
      <span className={css.berries}>berries.</span>
    </span>
  );
}

/**
 * The opening of the home page: one strawberry leaves the headline, turns past
 * four facts and goes down into the chocolate that comes up the page. On that is
 * the big line, with three chocolates poured behind it. Below it stands an empty
 * glass under its name, in the middle. It is filled layer by layer, with words close
 * round it, and the strawberry lands on top. Then it turns while all the words go on
 * up behind it, so it seems to go down. The next section slides over it, and it comes
 * out below that one, in its box among the desserts (`landing.ts`). All of it follows the scrolling, both ways. The 3D
 * fills the space between the words behind it and the words in front of it.
 *
 * Without movement or 3D the same parts simply follow one another down the
 * page, with still pictures.
 */
export function Opening() {
  preload(still.src, { as: "image", imageSrcSet: SOURCES, imageSizes: SIZES, fetchPriority: "high" });
  const { products, chocolates, settings, content } = useStoreData();
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<OpeningScene | null>(null);
  const [state, setState] = useState<"waiting" | "live" | "simple">("waiting");
  /** Started with the pictures, and the 3D has arrived since. */
  const [arrived, setArrived] = useState(false);

  const facts = useMemo(() => {
    const available = products.filter((p) => p.isAvailable);
    const minPrice = available.length > 0 ? Math.min(...available.map((p) => startingPriceOfProduct(p).from)) : 100;
    const chocCount = new Set(
      available.flatMap((p) => p.variants.filter((v) => v.isEnabled).map((v) => v.chocolateId ?? v.optionKey)),
    ).size || chocolates.filter((c) => c.isActive).length;
    return {
      desserts: available.length || 8,
      chocolates: chocCount || 5,
      from: minPrice,
      hours: settings.hoursLabel.replace(/^Open\s+/i, "") || "10 PM to 3 AM",
    };
  }, [products, chocolates, settings.hoursLabel]);

  useEffect(() => {
    const root = track.current;
    const surface = canvas.current;
    if (!root || !surface) return;
    gsap.registerPlugin(ScrollTrigger);
    let gone = false;
    let near = true;
    let story = 0;

    const simplify = () => {
      if (gone) return;
      setState("simple");
      lendGlass(null);
      scene.current?.dispose();
      scene.current = null;
      reportOpening(1);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const stillMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = lightFor();
    if (stillMotion || light) {
      const later = requestAnimationFrame(simplify);
      // The strawberry in the picture comes alive in its place. Only at the top
      // of the page: anywhere else, everything would move under the reader.
      const upgrade = () => {
        if (gone || window.scrollY > window.innerHeight * 0.15) return;
        window.removeEventListener("scroll", upgrade);
        trust();
        setState("waiting");
        setArrived(true);
      };
      if (!stillMotion && light === "for-now") {
        bringParts().then(() => {
          if (gone) return;
          window.addEventListener("scroll", upgrade, { passive: true });
          upgrade();
        }, () => {});
      }
      return () => {
        gone = true;
        cancelAnimationFrame(later);
        window.removeEventListener("scroll", upgrade);
      };
    }
    // The page has just grown longer than its pictures were.
    if (arrived) requestAnimationFrame(() => ScrollTrigger.refresh());

    const timed = [...root.querySelectorAll<HTMLElement>("[data-from]")];
    const filled = [...root.querySelectorAll<HTMLElement>("[data-at]")];
    const acts = [...root.querySelectorAll<HTMLElement>("[data-name]")];
    const set = (node: HTMLElement, name: string, value: string) => {
      if (node.dataset[name] !== value) node.dataset[name] = value;
    };
    /**
     * Moves parts up the page together: so many screens below their place. Set on
     * the parts themselves. As a variable on the whole opening it would be handed
     * down to everything in it, on every frame, and clearing that up costs a pause.
     */
    const ride = (group: string) => {
      const nodes = [...root.querySelectorAll<HTMLElement>(`[data-rides="${group}"]`)];
      let now = "";
      return (below: number) => {
        const next = `0 ${(below * 100).toFixed(2)}svh`;
        if (next === now) return;
        now = next;
        for (const node of nodes) node.style.translate = next;
      };
    };
    const moveChocolate = ride("chocolate");
    const moveWords = ride("words");
    const line = root.querySelector<HTMLElement>('[data-name="pure"]');
    let poured = "";
    /** The section of chocolate, and all that belongs to the 3D, moves with it frame by frame. */
    const onFrame = (at: number) => {
      const lift = part(at, LEAVE);
      moveChocolate(1 - part(at, FLOOD) - lift);
      moveWords(1 - lift - part(at, RISE) * (RISE[1] - RISE[0]));
      const pour = part(at, POUR).toFixed(3);
      if (pour !== poured) line?.style.setProperty("--pour", pour);
      poured = pour;
      // The strawberry goes into it, so it is behind the 3D until it covers everything.
      set(root, "over", String(!scene.current || at >= FLOOD[1]));
      const full = filledAt(at);
      for (const node of filled) set(node, "on", String(full > 0 && full >= Number(node.dataset.at)));
    };
    const follow = (progress: number) => {
      story = progress * LENGTH;
      const act = actAt(story);
      for (const node of acts) set(node, "on", String(node.dataset.name === act));
      for (const node of timed) set(node, "on", String(story >= Number(node.dataset.from)));
      set(root, "ground", isBrown(story) ? "chocolate" : "vanilla");
      root.style.setProperty("--go", part(story, TURN).toFixed(3));
      if (!scene.current) onFrame(story);
      scene.current?.setStory(story);
      scene.current?.setVisible(near && story < LENGTH);
    };
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => follow(self.progress),
      onRefresh: (self) => {
        scene.current?.measure();
        follow(self.progress);
      },
    });
    follow(trigger.progress);

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      scene.current?.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    const seen = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      scene.current?.setVisible(near && story < LENGTH);
    });
    seen.observe(surface);

    const spots = () => {
      const origin = surface.getBoundingClientRect();
      const found = {} as Spots;
      for (const node of root.querySelectorAll<HTMLElement>("[data-spot]")) {
        const box = node.getBoundingClientRect();
        found[node.dataset.spot as SpotName] = {
          x: box.left - origin.left + box.width / 2,
          y: box.top - origin.top + box.height / 2,
          h: box.height,
        };
      }
      return found;
    };

    const start = async () => {
      if (gone) return;
      try {
        const parts = takeParts();
        const { createScene } = await parts.code;
        if (gone) return;
        reportOpening(0.2);
        const made = await createScene(surface, {
          story,
          parts,
          spots,
          onFrame,
          onLost: simplify,
          onProgress: (amount) => reportOpening(0.2 + amount * 0.8),
        });
        if (gone) return made.dispose();
        scene.current = made;
        made.setStory(story);
        made.setVisible(near && story < LENGTH);
        lendGlass(made.paint);
        setState("live");
      } catch (error) {
        if (gone) return;
        console.warn("3D is unavailable, showing pictures instead.", error);
        simplify();
      }
    };
    void start();

    return () => {
      gone = true;
      trigger.kill();
      seen.disconnect();
      window.removeEventListener("pointermove", onPointer);
      lendGlass(null);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [arrived]);

  /** The Tab key can come back to the button on the first screen, so go there. */
  const travel = (event: FocusEvent<HTMLElement>) => {
    const root = track.current;
    const act = event.target.closest<HTMLElement>("[data-name]");
    if (!root || !act || act.dataset.on === "true" || state === "simple" || !event.target.matches(":focus-visible")) return;
    glideTo(root.getBoundingClientRect().top + window.scrollY, 0.7);
  };

  const heroCustomTitle = content.heroTitle && content.heroTitle !== "Strawberries." ? content.heroTitle : null;
  const heroImgSrc = content.heroImageUrl ? content.heroImageUrl : still.src;

  return (
    <section
      ref={track}
      onFocus={travel}
      data-ground="vanilla"
      data-state={state}
      data-simple={state === "simple"}
      className={css.opening}
      style={{ "--length": LENGTH } as CSSProperties}
    >
      <div className={css.stage}>
        <canvas ref={canvas} className={css.canvas} aria-hidden="true" />

        {/* Hero */}
        <div data-name="hero" data-on="true" className={`${css.act} ${css.hero}`}>
          <Spot name="hero" />
          <picture className={css.berry}>
            <img
              src={heroImgSrc}
              srcSet={content.heroImageUrl ? undefined : SOURCES}
              sizes={content.heroImageUrl ? undefined : SIZES}
              width={still.width}
              height={still.height}
              alt="A fresh red strawberry"
              fetchPriority="high"
            />
          </picture>
          {/* Said once as whole words; the drawn letters are split up around the fruit. */}
          <h1 className={css.title}>
            <span className="sr-only">
              {content.heroEyebrow || "Real"} {content.heroTitle || "Strawberries."}
            </span>
            <span aria-hidden="true">
              <span className={css.real}>{content.heroEyebrow || "Real"}</span>
              <span className={css.whole}>
                {/* The cream edge is a layer of its own, under all the letters. */}
                {heroCustomTitle ? (
                  <>
                    <span className={css.edge}>{heroCustomTitle}</span>
                    <span className={css.ink}>{heroCustomTitle}</span>
                  </>
                ) : (
                  <>
                    <Word className={css.edge} />
                    <Word className={css.ink} />
                  </>
                )}
              </span>
            </span>
          </h1>
          <p className={`${css.hand} ${css.sum}`}>
            <Burst className={css.sumBurst} order={3} />
            {content.heroFormula && content.heroFormula !== "Fresh strawberries + rich chocolate = pure bliss" ? (
              <span>{content.heroFormula}</span>
            ) : (
              <>
                <span>Fresh strawberries</span> <span>+ rich chocolate</span> <span>= pure bliss</span>
              </>
            )}
            <Underline className={css.sumLine} order={4} />
            <Heart className={css.sumHeart} order={6} />
            <LoopArrow className={css.sumArrow} order={5} />
          </p>
          <p className={`${css.hand} ${css.joy}`}>
            {content.heroTagline || "Real happiness"}
            <Underline className={css.joyLine} order={7} />
            <Heart className={css.joyHeart} order={8} />
          </p>
          <div className={css.buy}>
            <p className={css.from}>
              <Blot>
                <small>from</small> ₹{facts.from}
              </Blot>
              <Arrow className={css.fromArrow} order={9} />
            </p>
            <ButtonLink href="/desserts">{content.heroCtaLabel || "See the desserts"}</ButtonLink>
          </div>
        </div>
        <div className={css.top}>
          <picture className={css.cornerLeft}>
            <img {...corner(cornerLeft, cornerLeftSmall)} width={cornerLeft.width} height={cornerLeft.height} alt="" />
          </picture>
          <picture className={css.cornerRight}>
            <img {...corner(cornerRight, cornerRightSmall)} width={cornerRight.width} height={cornerRight.height} alt="" />
          </picture>
        </div>

        {/* Four facts */}
        <div data-name="facts" className={`${css.act} ${css.facts}`}>
          <Spot name="turn" />
          <h2 className="sr-only">{settings.storeName} in four facts</h2>
          <picture className={css.still}>
            <img src={state === "simple" ? heroImgSrc : undefined} width={still.width} height={still.height} alt="" />
          </picture>
          <ul>
            <li data-from={FACT_TIMES[0]} className={css.factOne}>
              <strong>{facts.desserts}</strong>
              <span>desserts</span>
              <Underline order={0} />
            </li>
            <li data-from={FACT_TIMES[1]} className={css.factTwo}>
              <Blot>
                <strong>{facts.chocolates}</strong> <span>chocolate choices</span>
              </Blot>
            </li>
            <li data-from={FACT_TIMES[2]} className={css.factThree}>
              <Blot>
                <span>from</span> <strong>₹{facts.from}</strong>
              </Blot>
              <Heart order={0} />
            </li>
            <li data-from={FACT_TIMES[3]} className={css.factFour}>
              <Brush>
                <strong>{facts.hours}</strong>
              </Brush>
              <span>every night</span>
              <Burst order={0} />
            </li>
          </ul>
        </div>

        {/* The strawberry goes down into this. It comes up the page like any section, and the 3D draws its surface. */}
        <div className={css.act}>
          <Spot name="dip" />
        </div>
        <div data-rides="chocolate" className={css.flood} aria-hidden="true" />

        <PureLine />

        {/* The glass fills up under its name, and the words of its layers come round it one by one. Then they all go on up */}
        <div data-name="served" className={`${css.act} ${css.served}`}>
          <Spot name="served" />
          <picture className={css.glassPicture}>
            <img src={state === "simple" ? glassPicture.src : undefined} width={800} height={1000} alt="" />
          </picture>
          <h2 data-rides="words">
            <span>Strawberry</span> <span>in Glass</span>
          </h2>
          <p data-rides="words" className={css.layers}>
            <span data-at={LAYER_WORDS[0]}>
              <Brush>Layers of</Brush>
            </span>{" "}
            <span data-at={LAYER_WORDS[1]}>Freshness,</span> <span data-at={LAYER_WORDS[2]}>Richness</span>{" "}
            <span data-at={LAYER_WORDS[3]}>&amp; Happiness</span>
          </p>
          <p data-rides="words" className={css.spoon}>
            <span>Grab a</span> <span>Spoon</span>
          </p>
        </div>
      </div>
    </section>
  );
}
