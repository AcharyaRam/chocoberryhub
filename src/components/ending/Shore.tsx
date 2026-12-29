"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { CURVE } from "@/components/ui/curve";
import css from "./ending.module.css";
import floating from "./pictures/floating.webp";

/** The game is fetched only when someone asks to play. */
const Game = dynamic(() => import("./Game"), { ssr: false });

/**
 * Where the page above ends: one slow curve, and two strawberries resting on
 * it. Press them and they become a little game. Where movement is unwanted
 * they are only strawberries.
 */
export function Shore() {
  const [playing, setPlaying] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <div className={css.shore}>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path fill="var(--color-chocolate)" d={`${CURVE}V0H0Z`} />
        </svg>
        <Image src={floating} alt="" sizes="100px" />
        <Image src={floating} alt="" sizes="100px" />
        <button ref={button} type="button" className={css.play} onClick={() => setPlaying(true)}>
          <span>
            Catch us!<span className="sr-only"> Play a little game</span>
          </span>
        </button>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path fill="var(--color-pink)" d={`${CURVE}V101H0Z`} />
        </svg>
      </div>
      {playing && (
        <Game
          onClose={() => {
            setPlaying(false);
            button.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
