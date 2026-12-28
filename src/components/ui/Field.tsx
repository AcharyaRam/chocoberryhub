import type { InputHTMLAttributes, Ref } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
  id: string;
  label: string;
  optional?: boolean;
  /** What to fix, in plain words. */
  problem?: string;
};

/** A line to write on. Takes the text colour of the section it is in. */
export function Field({ id, label, optional, problem, className = "", ...rest }: Props) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-lg leading-none font-extrabold">
        {label}
        {optional && <span className="font-medium"> (optional)</span>}
      </label>
      <input
        id={id}
        required={!optional}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        // Room for the label above, and for the cart's total bar below.
        className="mt-1 block scroll-mt-12 scroll-mb-64 h-13 w-full min-w-0 appearance-none rounded-none border-b-2 border-current bg-transparent text-xl font-medium outline-offset-3 [color-scheme:dark] in-data-[ground=cream]:[color-scheme:light]"
        {...rest}
      />
      {problem && (
        <p id={`${id}-problem`} role="alert" className="mt-2 text-lg leading-snug font-bold">
          {problem}
        </p>
      )}
    </div>
  );
}
