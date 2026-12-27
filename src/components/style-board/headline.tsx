"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export const headlineFonts = [
  {
    id: "shrikhand",
    name: "Shrikhand",
    note: "Painted-sign energy. It shares its name with the Gujarati sweet and comes with matching Gujarati letters.",
  },
  {
    id: "bagel",
    name: "Bagel",
    note: "Soft and poured, like something that has just set. The friendliest of the three.",
  },
  {
    id: "anek",
    name: "Anek",
    note: "Wide and modern. The same family as the reading text, so it is the calmest choice.",
  },
] as const;

type HeadlineFont = (typeof headlineFonts)[number]["id"];

const Context = createContext<{
  font: HeadlineFont;
  setFont: (font: HeadlineFont) => void;
} | null>(null);

function useHeadline() {
  const value = useContext(Context);
  if (!value) throw new Error("Use inside HeadlineProvider");
  return value;
}

/** Sets the headline font for the whole board. */
export function HeadlineProvider({ children }: { children: ReactNode }) {
  const [font, setFont] = useState<HeadlineFont>("shrikhand");
  return (
    <Context value={{ font, setFont }}>
      <div data-headline={font}>{children}</div>
    </Context>
  );
}

/** The three candidates at full size. Choosing one changes the whole board. */
export function HeadlineRows() {
  const { font, setFont } = useHeadline();
  return (
    <fieldset>
      <legend className="sr-only">Headline font</legend>
      {headlineFonts.map((option) => (
        <label
          key={option.id}
          data-headline={option.id}
          className="group grid cursor-pointer gap-x-10 gap-y-3 border-t-2 border-chocolate py-7 has-focus-visible:outline-3 has-focus-visible:outline-chocolate md:py-9 lg:grid-cols-[1fr_21rem] lg:items-end"
        >
          <input
            type="radio"
            name="headline-row"
            checked={font === option.id}
            onChange={() => setFont(option.id)}
            className="sr-only"
          />
          <span className="headline transition-colors duration-300 [--size:clamp(2rem,10.2vw,4.5rem)] lg:[--size:clamp(4rem,7.1vw,7.5rem)] group-hover:text-berry group-has-checked:text-berry">
            Pure Chocolate.
          </span>
          <span className="max-w-xl leading-snug">
            <strong className="block text-xl font-extrabold">
              {option.name}
              {font === option.id && " is showing now"}
            </strong>
            {option.note}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** Stays on screen, so every section can be judged in every font. */
export function HeadlineDock() {
  const { font, setFont } = useHeadline();
  return (
    <fieldset
      data-ground="cream"
      className="fixed inset-x-0 bottom-4 z-20 mx-auto flex w-fit rounded-full bg-cream p-1.5 text-chocolate shadow-[0_0_0_2px_var(--color-chocolate)]"
    >
      <legend className="sr-only">Headline font for the whole page</legend>
      {headlineFonts.map((option) => (
        <label
          key={option.id}
          data-headline={option.id}
          className="grid min-h-11 cursor-pointer place-items-center rounded-full px-4 transition-colors duration-300 has-checked:bg-berry has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-chocolate sm:px-6"
        >
          <input
            type="radio"
            name="headline-dock"
            checked={font === option.id}
            onChange={() => setFont(option.id)}
            className="sr-only"
          />
          <span className="headline [--size:1.15rem]">{option.name}</span>
        </label>
      ))}
    </fieldset>
  );
}
