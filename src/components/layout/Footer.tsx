"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { MeltEdge } from "@/components/ui/MeltEdge";
import { callUrl, instagramUrl, spokenPhone, stall } from "@/data/stall";
import { warmDrawings } from "@/lib/warm";

const letters = "headline block [--size:27vw] leading-[0.86]! sm:[--size:10.6vw] sm:leading-none! sm:whitespace-nowrap";

const DIPPED = 48;

/** Everything below a wavy chocolate surface. `level` is in percent from the top. */
function below(level: number, time = 0) {
  let points = "";
  for (let i = 0; i <= 72; i++) {
    const wave = Math.sin(i * 0.62 + time) * 0.05 + Math.sin(i * 0.27 - time * 1.4) * 0.035;
    points += `${(-4 + i * 1.5).toFixed(1)}% calc(${level.toFixed(2)}% + ${wave.toFixed(3)}em),`;
  }
  return `polygon(${points}104% 140%,-4% 140%)`;
}

/** Three lines on a phone, one line everywhere else. */
function Name() {
  return (
    <>
      <span className="block sm:inline">Choco</span>
      <span className="block sm:inline">Berry</span> <span className="block sm:inline">Hub</span>
    </>
  );
}

/** The name itself gets dipped as the page comes to its end. */
export function Footer() {
  useEffect(() => {
    if (document.documentElement.dataset.intro !== "pending") warmDrawings(() => true);
  }, []);

  const nameRef = useRef<HTMLDivElement>(null);
  const coatRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    const coat = coatRef.current;
    if (!name || !coat || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const chocolate = { level: 125, time: 0 };
    const draw = () => {
      coat.style.clipPath = below(chocolate.level, chocolate.time);
    };
    draw();
    const context = gsap.context(() => {
      gsap.to(chocolate, {
        level: DIPPED,
        time: 5,
        ease: "power1.inOut",
        onUpdate: draw,
        scrollTrigger: { trigger: name, start: "top 92%", end: "max", scrub: 0.5 },
      });
    });
    return () => context.revert();
  }, []);

  const link = "flex min-h-12 items-center whitespace-nowrap underline decoration-2 underline-offset-6 hover:decoration-4";
  return (
    <footer data-ground="pink" className="relative overflow-clip bg-pink pt-52 sm:pt-64">
      <MeltEdge color="var(--color-chocolate)" gloss="var(--color-coat-milk)" drop={200} seed={90} />
      <div className="gutter relative flex flex-col justify-between gap-12 beside:flex-row beside:items-end">
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/menu">See the menu</ButtonLink>
          <ButtonLink kind="quiet" href={instagramUrl} target="_blank" rel="noopener">
            @{stall.instagram}
          </ButtonLink>
        </div>
        <div className="flex flex-col gap-x-10 gap-y-6 text-xl leading-snug font-medium sm:flex-row">
          <div>
            {stall.makers.map(({ name, phone }) => (
              <a key={phone} href={callUrl(phone)} className={link}>
                {name}, {spokenPhone(phone)}
              </a>
            ))}
          </div>
          <div className="sm:pt-2.5">
            <p className="font-extrabold">{stall.hours}</p>
            <p>{stall.address}</p>
            {stall.fssai && <p>FSSAI {stall.fssai}</p>}
          </div>
        </div>
      </div>
      <div ref={nameRef} className="relative mt-16 px-[2.4vw] pb-[5vw] text-berry sm:mt-24 sm:pb-[2.4vw]">
        <p aria-hidden="true" className={letters}>
          <Name />
        </p>
        <p
          ref={coatRef}
          aria-hidden="true"
          style={{ clipPath: below(DIPPED) }}
          className={`absolute inset-x-[2.4vw] top-0 text-chocolate ${letters}`}
        >
          <Name />
        </p>
        <p className="sr-only">ChocoBerry Hub</p>
      </div>
    </footer>
  );
}
