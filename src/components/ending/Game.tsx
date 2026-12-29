"use client";

import { useEffect, useRef, useState } from "react";
import berry from "@/components/opening/pictures/berry-small.webp";
import dipped from "@/components/opening/pictures/dipped-milk.webp";
import { Button, ButtonLink } from "@/components/ui/Button";
import { glideTo } from "@/lib/scroll";
import css from "./ending.module.css";
import { caught, gapAt, isDipped, ROUND, speedAt, worth, type Falling } from "./round";

const colour = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`);

/** Where each one lies in the bowl, from the middle out and then a second layer. */
const PLACES = [[0, -0.1], [-0.42, -0.04], [0.42, -0.06], [-0.8, 0], [0.8, 0], [-0.2, -0.42], [0.24, -0.4], [0.02, -0.72]];

/** Made once at the size it falls, because shrinking a picture sixty times a second is slow. */
async function sprite(src: string, width: number, height: number) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const pen = canvas.getContext("2d");
  if (pen) {
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

/**
 * Strawberries fall, the waffle bowl catches them. It lies over the end of the
 * page and nothing more: the wheel, an upward swipe and Escape all leave it.
 */
export default function Game({ onClose }: { onClose: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);

  useEffect(() => {
    glideTo(document.documentElement.scrollHeight - window.innerHeight, 0.7);
  }, []);

  useEffect(() => {
    const box = stage.current;
    const board = canvas.current;
    const pen = board?.getContext("2d");
    if (!box || !board || !pen) return;
    box.focus({ preventScroll: true });

    let stopped = false;
    let frame = 0;
    let last = 0;
    let seen = false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = 0;
    let height = 0;
    let fruit = 0;
    let half = 0;
    const size = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      board.width = Math.round(width * dpr);
      board.height = Math.round(height * dpr);
      fruit = Math.min(96, Math.max(58, width * 0.062));
      half = fruit * 1.05;
    };
    size();
    let bowl = width / 2;
    let target = bowl;
    let clock = 0;
    let next = 0.35;
    let count = 0;
    let points = 0;
    let bump = 0;
    let inBowl: Falling[] = [];
    let falling: Falling[] = [];
    let cheers: { x: number; age: number; text: string }[] = [];
    const held = { left: false, right: false };
    const inks = { wafer: colour("wafer"), line: colour("shine-milk"), lattice: colour("coat-milk"), rim: colour("coat-milk"), berry: colour("berry") };
    const hand = getComputedStyle(box).getPropertyValue("--hand");
    let pictures: HTMLCanvasElement[] = [];

    const drawBowl = (y: number) => {
      const deep = half * 0.86;
      const outline = () => {
        pen.beginPath();
        pen.moveTo(-half * 1.12, 0);
        pen.quadraticCurveTo(-half * 0.95, deep, -half * 0.5, deep);
        pen.lineTo(half * 0.5, deep);
        pen.quadraticCurveTo(half * 0.95, deep, half * 1.12, 0);
        pen.closePath();
      };
      pen.save();
      pen.translate(bowl, y);
      pen.rotate((target - bowl) * 0.0007);
      pen.scale(1 + bump * 0.06, 1 - bump * 0.09);
      // What has been caught looks over the rim.
      for (const [i, one] of inBowl.entries()) {
        pen.save();
        pen.translate(PLACES[i][0] * half, PLACES[i][1] * fruit);
        pen.rotate(one.turn);
        pen.drawImage(pictures[one.dipped ? 1 : 0], -fruit * 0.36, -fruit * 0.42, fruit * 0.72, fruit * 0.81);
        pen.restore();
      }
      outline();
      // Lit from the upper left, like everything else.
      const light = pen.createLinearGradient(-half, 0, half, deep);
      light.addColorStop(0.25, inks.wafer);
      light.addColorStop(1, inks.line);
      pen.fillStyle = light;
      pen.fill();
      pen.save();
      pen.clip();
      pen.strokeStyle = inks.lattice;
      pen.globalAlpha = 0.55;
      pen.lineWidth = Math.max(2, fruit * 0.04);
      pen.beginPath();
      for (let x = -3; x <= 3; x += 0.34) {
        pen.moveTo(x * half, 0);
        pen.lineTo((x + 0.8) * half, deep);
        pen.moveTo(x * half, 0);
        pen.lineTo((x - 0.8) * half, deep);
      }
      pen.stroke();
      pen.restore();
      outline();
      pen.strokeStyle = inks.rim;
      pen.lineWidth = Math.max(3, fruit * 0.07);
      pen.lineJoin = "round";
      pen.stroke();
      pen.restore();
    };

    const step = (now: number) => {
      if (stopped || !seen) return;
      const dt = Math.min(0.04, last ? (now - last) / 1000 : 0.016);
      last = now;
      clock += dt;
      const rim = height - half * 1.15;
      if (held.left !== held.right) target += (held.left ? -1 : 1) * width * 0.95 * dt;
      target = Math.min(width - half, Math.max(half, target));
      bowl += (target - bowl) * Math.min(1, dt * 16);
      bump = Math.max(0, bump - dt * 5);

      next -= dt;
      if (next <= 0 && clock < ROUND - 1) {
        next = gapAt(clock);
        falling.push({
          x: half + Math.random() * (width - half * 2),
          y: -fruit,
          dipped: isDipped(count++),
          turn: Math.random() - 0.5,
          spin: Math.random() * 3 - 1.5,
        });
      }
      falling = falling.filter((one) => {
        const before = one.y;
        one.y += speedAt(clock, one.dipped) * height * dt;
        one.turn += one.spin * dt;
        if (caught(before, one.y, rim, one.x, bowl, half * 1.12)) {
          points += worth(one);
          setScore(points);
          bump = 1;
          cheers.push({ x: one.x, age: 0, text: `+${worth(one)}` });
          inBowl = [...inBowl, one].slice(-PLACES.length);
          return false;
        }
        return one.y < height + fruit;
      });

      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, width, height);
      for (const one of falling) {
        pen.save();
        pen.translate(one.x, one.y);
        pen.rotate(one.turn);
        pen.drawImage(pictures[one.dipped ? 1 : 0], -fruit / 2, -fruit * 0.56, fruit, fruit * 1.125);
        pen.restore();
      }
      drawBowl(rim);
      pen.font = `700 ${Math.round(fruit * 0.5)}px ${hand}`;
      pen.textAlign = "center";
      pen.fillStyle = inks.berry;
      cheers = cheers.filter((cheer) => (cheer.age += dt) < 0.7);
      for (const cheer of cheers) {
        pen.globalAlpha = 1 - cheer.age / 0.7;
        pen.fillText(cheer.text, cheer.x, rim - fruit * (0.9 + cheer.age * 1.5));
      }
      pen.globalAlpha = 1;
      if (time.current) time.current.style.transform = `scaleX(${Math.max(0, 1 - clock / ROUND).toFixed(4)})`;

      if (clock >= ROUND && falling.length === 0) {
        stopped = true;
        setOver(true);
        return;
      }
      frame = requestAnimationFrame(step);
    };

    // It waits while it is out of sight.
    const looking = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting && pictures.length > 0;
        cancelAnimationFrame(frame);
        last = 0;
        if (seen && !stopped) frame = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );
    void Promise.all([
      sprite(berry.src, fruit * dpr, fruit * 1.125 * dpr),
      sprite(dipped.src, fruit * dpr, fruit * 1.125 * dpr),
    ]).then((both) => {
      if (stopped) return;
      pictures = both;
      looking.observe(box);
    });

    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && !event.isPrimary) return;
      target = event.clientX - box.getBoundingClientRect().left;
    };
    const key = (event: KeyboardEvent) => {
      const down = event.type === "keydown";
      if (event.key === "ArrowLeft") held.left = down;
      else if (event.key === "ArrowRight") held.right = down;
      else return;
      event.preventDefault();
    };
    const resized = new ResizeObserver(() => {
      if (box.clientWidth !== width || box.clientHeight !== height) size();
    });
    resized.observe(box);
    box.addEventListener("pointermove", point);
    box.addEventListener("pointerdown", point);
    box.addEventListener("keydown", key);
    box.addEventListener("keyup", key);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      looking.disconnect();
      resized.disconnect();
      box.removeEventListener("pointermove", point);
      box.removeEventListener("pointerdown", point);
      box.removeEventListener("keydown", key);
      box.removeEventListener("keyup", key);
    };
  }, [round]);

  return (
    <div
      ref={stage}
      role="group"
      aria-label="Strawberry game. Move the bowl with the left and right arrow keys. Press Escape to leave."
      tabIndex={-1}
      className={css.game}
      data-over={over}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <div className={css.score}>
        <p aria-hidden="true">{score}</p>
        <span aria-hidden="true" className={css.time}>
          <span ref={time} />
        </span>
        <p className={css.how}>Dipped ones count for 3</p>
      </div>
      <Button kind="quiet" className={css.leave} onClick={onClose}>
        Close
      </Button>
      <div role="status" className={css.result}>
        {over && (
          <>
            <p className={css.total}>
              <span className="sr-only">Your score: </span>
              {score}
            </p>
            <p className={css.cheer}>{score === 0 ? "They got away!" : "Now for the real ones."}</p>
          </>
        )}
      </div>
      {over && (
        <div className={css.again}>
          <Button
            onClick={() => {
              setScore(0);
              setOver(false);
              setRound(round + 1);
            }}
          >
            Play again
          </Button>
          <ButtonLink kind="quiet" href="/desserts">
            See the desserts
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
