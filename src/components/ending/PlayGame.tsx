"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { LoopArrow } from "@/components/brand/Doodles";
import berry from "@/components/opening/pictures/berry-small.webp";
import { Button } from "@/components/ui/Button";
import css from "./ending.module.css";

/** The game is fetched only when someone presses play. */
const Game = dynamic(() => import("./Game"), { ssr: false });

/** An invitation, nothing more. Not offered where movement is unwanted. */
export function PlayGame() {
  const [playing, setPlaying] = useState(false);
  const button = useRef<HTMLDivElement>(null);
  return (
    <div className={css.play}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
      <img loading="lazy" decoding="async" src={berry.src} width={berry.width} height={berry.height} alt="" />
      <div ref={button}>
        <p className={css.catch}>
          Catch the
          <br />
          strawberries!
          <LoopArrow className={css.catchArrow} order={1} />
        </p>
        <Button kind="quiet" onClick={() => setPlaying(true)}>
          Play
        </Button>
      </div>
      {playing && (
        <Game
          onClose={() => {
            setPlaying(false);
            button.current?.querySelector("button")?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
