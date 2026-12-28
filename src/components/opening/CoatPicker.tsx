import type { Coat } from "./scene/scene";
import css from "./opening.module.css";

const coats: { id: Coat; label: string; colour: string }[] = [
  { id: "milk", label: "Milk", colour: "var(--color-coat-milk)" },
  { id: "dark", label: "Dark", colour: "var(--color-coat-dark)" },
  { id: "white", label: "White", colour: "var(--color-coat-white)" },
];

export const isCoat = (id: string): id is Coat => coats.some((coat) => coat.id === id);

/** Milk, dark or white, for the strawberry that has just been dipped. */
export function CoatPicker({ value, onChange }: { value: Coat; onChange: (coat: Coat) => void }) {
  return (
    <fieldset className={css.coats}>
      <legend>Dip it in</legend>
      {coats.map(({ id, label, colour }) => (
        <label key={id}>
          <input type="radio" name="dip-chocolate" value={id} checked={value === id} onChange={() => onChange(id)} />
          <span aria-hidden="true" className={css.dot}>
            <span className={css.ring} />
            <span className={css.gap} />
            <span className={css.coat} style={{ background: colour }} />
          </span>
          {label}
        </label>
      ))}
    </fieldset>
  );
}
