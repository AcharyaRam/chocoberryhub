import type { Note } from "./scenes";
import css from "./product.module.css";

/** An arrow by hand: a bowed line, and a head turned the way it arrives. */
function arrow({ from, to, bow }: Omit<Note, "text">, tall: number) {
  // In a square space, or the head would lean on a wide picture.
  const [x1, y1, x2, y2] = [from[0], from[1] * tall, to[0], to[1] * tall];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [-(y2 - y1) / length, (x2 - x1) / length];
  const [cx, cy] = [(x1 + x2) / 2 + nx * bow, (y1 + y2) / 2 + ny * bow];
  const angle = Math.atan2(y2 - cy, x2 - cx);
  // Tall pictures are drawn narrower, so the same head needs more of the width.
  const head = tall > 1 ? 6.4 : 3.6;
  const wing = (turn: number) =>
    `${(x2 - Math.cos(angle + turn) * head).toFixed(2)} ${(y2 - Math.sin(angle + turn) * head).toFixed(2)}`;
  const at = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  return [`M${at(x1, y1)}Q${at(cx, cy)} ${at(x2, y2)}`, `M${wing(0.62)}L${at(x2, y2)}L${wing(-0.62)}`];
}

function Placed({ notes, tall }: { notes: readonly Note[]; tall: number }) {
  return (
    <>
      <svg viewBox={`0 0 100 ${100 * tall}`} aria-hidden="true" className={css.arrows}>
        {notes.map((note) => (
          <g key={note.text}>
            {arrow(note, tall).map((d, i) => (
              <path key={i} d={d} pathLength={1} />
            ))}
          </g>
        ))}
      </svg>
      {notes.map(({ text, from, side }) => (
        <p key={text} className={css.word} data-side={side} style={{ left: `${from[0]}%`, top: `${from[1]}%` }}>
          <span>{text}</span>
        </p>
      ))}
    </>
  );
}

/** Handwritten words around the dessert, each pointing at what it names. */
export function Notes({ notes, tall }: { notes: readonly Note[]; tall: number }) {
  const upright = notes.flatMap((note) => (note.upright === false ? [] : [{ ...note, ...note.upright }]));
  return (
    <>
      <div className={css.wideNotes}>
        <Placed notes={notes} tall={tall} />
      </div>
      <div className={css.uprightNotes}>
        <Placed notes={upright} tall={tall} />
      </div>
    </>
  );
}
