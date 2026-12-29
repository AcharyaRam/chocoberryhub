"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { preload } from "react-dom";
import { Arrow, Blot, Brush, Burst, Heart, LoopArrow, Underline } from "@/components/brand/Doodles";
import { AddToCart } from "@/components/cart/AddToCart";
import { ButtonLink } from "@/components/ui/Button";
import { ChocolatePicker } from "@/components/ui/ChocolatePicker";
import { Sheet, type Curtain } from "@/components/ui/Sheet";
import { Price } from "@/components/ui/Price";
import { describe, findLine, priceOf } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import { glideTo } from "@/lib/scroll";
import { lightFor, trust } from "@/lib/weak";
import { CoatPicker, isCoat } from "./CoatPicker";
import { bringParts, takeParts } from "./early";
import { facts } from "./facts";
import { reportOpening } from "./intro";
import css from "./opening.module.css";
import cornerLeft from "./pictures/corner-left.webp";
import cornerLeftSmall from "./pictures/corner-left-small.webp";
import cornerRight from "./pictures/corner-right.webp";
import cornerRightSmall from "./pictures/corner-right-small.webp";
import still from "./pictures/berry.webp";
import stillSmall from "./pictures/berry-small.webp";
import type { Coat, OpeningScene, SpotName, Spots } from "./scene/scene";
import { dippedPictures, glassPictures } from "./stills";
import { actAt, FACT_TIMES, GLASS, LENGTH, MELT, part, STOPS, TURN, WORD_TIMES, type Act } from "./timeline";

/** On phones, twice the screen's own size is as sharp as the eye can see. */
const SIZES = "(max-aspect-ratio: 2/3) min(55vw, 25svh), min(47vw, 75svh)";
const SOURCES = `${stillSmall.src} ${stillSmall.width}w, ${still.src} ${still.width}w`;

const corner = (large: StaticImageData, small: StaticImageData) => ({
  sizes: "(max-aspect-ratio: 2/3) 44vw, min(33vw, 53svh)",
  srcSet: `${small.src} ${small.width}w, ${large.src} ${large.width}w`,
  src: large.src,
});

const glass = findLine("strawberry-in-glass");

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
 * The opening of the home page: one strawberry, from the headline, through the
 * chocolate, to the top of a Strawberry in Glass. Words sit both behind and in
 * front of the 3D, which fills the space between them.
 *
 * Without movement or 3D the same parts simply follow one another down the
 * page, with still pictures.
 */
export function Opening() {
  preload(still.src, { as: "image", imageSrcSet: SOURCES, imageSizes: SIZES, fetchPriority: "high" });
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const curtain = useRef<Curtain>(null);
  const scene = useRef<OpeningScene | null>(null);
  const [state, setState] = useState<"waiting" | "live" | "simple">("waiting");
  const [coat, setCoat] = useState<Coat>("milk");
  /** Started with the pictures, and the 3D has arrived since. */
  const [arrived, setArrived] = useState(false);
  /** The glass is near, so its picture is worth fetching. */
  const [close, setClose] = useState(false);
  const variant = glass.variants.find((item) => item.chocolate === coat) ?? glass.variants[0];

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
      scene.current?.dispose();
      scene.current = null;
      reportOpening(1);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = lightFor();
    if (still || light) {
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
      if (!still && light === "for-now") {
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
    const acts = [...root.querySelectorAll<HTMLElement>("[data-name]")];
    const set = (node: HTMLElement, name: string, value: string) => {
      if (node.dataset[name] !== value) node.dataset[name] = value;
    };
    const follow = (progress: number) => {
      story = progress * LENGTH;
      if (story > GLASS[0]) setClose(true);
      const act = actAt(story);
      for (const node of acts) set(node, "on", String(node.dataset.name === act));
      for (const node of timed) set(node, "on", String(story >= Number(node.dataset.from)));
      root.style.setProperty("--go", part(story, TURN).toFixed(3));
      const melt = part(story, MELT);
      set(root, "ground", act === "dip" || melt > 0.42 ? "chocolate" : "vanilla");
      scene.current?.setStory(story);
      curtain.current?.draw(melt);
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
      scene.current?.setVisible(near);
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
          coat: "milk",
          story,
          parts,
          spots,
          onLost: simplify,
          onProgress: (amount) => reportOpening(0.2 + amount * 0.8),
        });
        if (gone) return made.dispose();
        scene.current = made;
        made.setStory(story);
        made.setVisible(near);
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
      scene.current?.dispose();
      scene.current = null;
    };
  }, [arrived]);

  const choose = (next: string) => {
    if (!isCoat(next)) return;
    setCoat(next);
    scene.current?.setChocolate(next);
  };

  /** The Tab key can land on something from another moment, so go there. */
  const travel = (event: FocusEvent<HTMLElement>) => {
    const root = track.current;
    const act = event.target.closest<HTMLElement>("[data-name]");
    const stop = STOPS[act?.dataset.name as Act];
    if (!root || stop === undefined || state === "simple" || !event.target.matches(":focus-visible")) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const length = root.offsetHeight - window.innerHeight;
    const melting = window.scrollY > top + (MELT[0] / LENGTH) * length;
    if (act?.dataset.on !== "true" || melting) glideTo(top + (stop / LENGTH) * length, 0.7);
  };

  return (
    <section
      ref={track}
      onFocus={travel}
      data-ground="vanilla"
      data-state={state}
      data-simple={state === "simple"}
      data-coat={coat}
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
              src={still.src}
              srcSet={SOURCES}
              sizes={SIZES}
              width={still.width}
              height={still.height}
              alt="A fresh red strawberry"
              fetchPriority="high"
            />
          </picture>
          {/* Said once as whole words; the drawn letters are split up around the fruit. */}
          <h1 className={css.title}>
            <span className="sr-only">Real Strawberries.</span>
            <span aria-hidden="true">
              <span className={css.real}>Real</span>
              <span className={css.whole}>
                {/* The cream edge is a layer of its own, under all the letters. */}
                <Word className={css.edge} />
                <Word className={css.ink} />
              </span>
            </span>
          </h1>
          <p className={`${css.hand} ${css.sum}`}>
            <Burst className={css.sumBurst} order={3} />
            <span>Fresh strawberries</span> <span>+ rich chocolate</span> <span>= pure bliss</span>
            <Underline className={css.sumLine} order={4} />
            <Heart className={css.sumHeart} order={6} />
            <LoopArrow className={css.sumArrow} order={5} />
          </p>
          <p className={`${css.hand} ${css.joy}`}>
            Real happiness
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
            <ButtonLink href="/desserts">See the desserts</ButtonLink>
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
          <h2 className="sr-only">ChocoBerry Hub in four facts</h2>
          <picture className={css.still}>
            <img src={state === "simple" ? still.src : undefined} width={still.width} height={still.height} alt="" />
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

        {/* The dip */}
        <div data-name="dip" className={`${css.act} ${css.dip}`}>
          <Spot name="dip" />
          <h2>
            <span className={css.rich}>Rich</span> <span className={css.chocolate}>Chocolate</span>
          </h2>
        </div>

        {/* Dipped */}
        <div data-name="happy" className={`${css.act} ${css.happy}`}>
          <Spot name="happy" />
          <h2 className="sr-only">A strawberry dipped in chocolate</h2>
          <CoatPicker value={coat} onChange={choose} />
          <picture className={css.still}>
            <img src={state === "simple" ? dippedPictures[coat].src : undefined} width={800} height={900} alt="" />
          </picture>
        </div>

        {/* Strawberry in Glass, being filled */}
        <div data-name="layers" className={`${css.act} ${css.layers}`}>
          <Spot name="glass" />
          <h2>
            <span className={css.layersOf}>
              <Brush>Layers of</Brush>
            </span>{" "}
            <span data-from={WORD_TIMES[0]}>Freshness,</span> <span data-from={WORD_TIMES[1]}>Richness</span>{" "}
            <span data-from={WORD_TIMES[2]}>&amp; Happiness</span>
          </h2>
        </div>

        {/* And served */}
        <div data-name="served" className={`${css.act} ${css.served}`}>
          <Spot name="served" />
          <picture className={css.glassPicture}>
            <img
              src={close || state === "simple" ? glassPictures[coat].src : undefined}
              width={800}
              height={1000}
              alt=""
              data-dessert={glass.slug}
            />
          </picture>
          <div data-ground="vanilla" className={css.order}>
            <h2>
              <span>Strawberry</span> <span>in Glass</span>
            </h2>
            <p key={priceOf(variant)} className={css.price}>
              <Blot>
                <Price amount={priceOf(variant)} />
              </Blot>
            </p>
            <p className={css.about}>{describe(glass, variant)}</p>
            <ChocolatePicker line={glass} name="opening-glass" value={coat} onChange={choose} compact />
            <div className={css.buttons}>
              <AddToCart choice={{ slug: glass.slug, chocolate: coat, extras: [] }} />
              <ButtonLink kind="quiet" href={dessertHref(glass.slug, coat)}>
                Take a closer look
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className={css.curtain}>
          <Sheet ref={curtain} color="var(--color-chocolate)" />
        </div>
      </div>
    </section>
  );
}
