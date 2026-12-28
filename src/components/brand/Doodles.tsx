import type { ReactNode } from "react";
import css from "./doodles.module.css";

/** Pen marks from the printed menus. They draw themselves once, when seen. */
type Props = { className?: string; order?: number };

function Pen({ box, children, className = "", order = 0 }: Props & { box: string; children: ReactNode }) {
  return (
    <svg viewBox={box} aria-hidden="true" className={`${css.pen} ${className}`} style={{ "--order": order } as React.CSSProperties}>
      {children}
    </svg>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", pathLength: 1 } as const;

export const Heart = (props: Props) => (
  <Pen box="0 0 60 56" {...props}>
    <path {...line} strokeWidth="4.5" d="M31 50C20 41 6 30 6 17C6 8 14 4 20 6C26 8 29 14 30 20C32 12 38 5 46 6C54 8 56 17 52 25C47 35 38 43 29 51" />
  </Pen>
);

/** Three quick strokes beside something worth looking at. */
export const Burst = (props: Props) => (
  <Pen box="0 0 60 70" {...props}>
    <path {...line} strokeWidth="6" d="M48 12L30 26" />
    <path {...line} strokeWidth="6" d="M40 36L8 34" />
    <path {...line} strokeWidth="6" d="M48 58L28 48" />
  </Pen>
);

export const Underline = (props: Props) => (
  <Pen box="0 0 240 22" {...props}>
    <path {...line} strokeWidth="5" d="M5 14C60 5 150 3 234 7C180 8 120 11 84 18" />
  </Pen>
);

/** A long loose arrow, curling once on the way. Points left and down. */
export const LoopArrow = (props: Props) => (
  <Pen box="0 0 190 120" {...props}>
    <path {...line} strokeWidth="4.5" d="M184 12C158 6 118 14 104 38C94 56 108 72 122 62C136 51 122 32 100 36C66 42 34 66 14 100" />
    <path {...line} strokeWidth="4.5" d="M10 72C10 84 11 94 13 102C24 98 34 94 44 92" />
  </Pen>
);

/** A short bowed arrow. Points right. */
export const Arrow = (props: Props) => (
  <Pen box="0 0 130 60" {...props}>
    <path {...line} strokeWidth="4.5" d="M5 14C34 44 76 52 122 38" />
    <path {...line} strokeWidth="4.5" d="M102 22C110 28 117 33 123 38C115 43 108 49 103 56" />
  </Pen>
);

/** The dry-brush stroke behind section names on the menus. */
export function Brush({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`${css.brush} ${className}`}>
      <svg viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
        <path
          fill="currentColor"
          d="M22 20L62 16L30 12L96 8L250 5L300 10L270 13L314 18L286 23L318 34L298 40L319 50L300 57L316 66L284 72L306 80L240 86L252 91L120 92L40 88L64 84L14 78L34 71L4 62L24 55L2 44L22 38L6 28Z"
        />
      </svg>
      <span>{children}</span>
    </span>
  );
}

/** The pink paint blot behind every price on the menus. */
export function Blot({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`${css.blot} ${className}`}>
      <svg viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true">
        <path
          fill="currentColor"
          d="M18 16C34 6 50 12 66 7C88 1 108 9 126 5C148 1 168 6 182 15C196 23 190 34 195 46C200 60 192 70 194 82C196 96 178 100 164 102C146 106 132 100 114 105C94 110 78 102 60 105C42 108 24 106 13 97C2 88 9 76 5 64C1 50 8 42 6 32C5 25 10 20 18 16Z"
        />
      </svg>
      <span>{children}</span>
    </span>
  );
}
