import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

/** One "main" per screen. "quiet" for everything beside it. */
type Kind = "main" | "quiet";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind };

function look(kind: Kind) {
  const colours =
    kind === "main"
      ? "bg-(--btn) text-(--btn-text)"
      : "text-(--btn-line) shadow-[inset_0_0_0_2px_var(--btn-line)]";
  return `dip inline-flex min-h-14 cursor-pointer items-center justify-center rounded-full px-7 pt-[0.15em] text-lg leading-none font-bold whitespace-nowrap ${colours}`;
}

/** Colours come from the data-ground of the surrounding section. */
export function Button({ kind = "main", className = "", ...rest }: Props) {
  return <button type="button" className={`${look(kind)} ${className}`} {...rest} />;
}

/** Looks like a button, goes somewhere. Paths starting with / stay on the site. */
export function ButtonLink({
  kind = "main",
  className = "",
  href,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { kind?: Kind; href: string }) {
  const classes = `${look(kind)} ${className}`;
  if (href.startsWith("/")) return <Link href={href} className={classes} {...rest} />;
  return <a href={href} className={classes} {...rest} />;
}

/** Round add button, for product rows and cards. */
export function AddButton({
  label,
  ...rest
}: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="dip inline-grid size-14 shrink-0 cursor-pointer place-items-center rounded-full bg-(--btn) text-(--btn-text)"
      {...rest}
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}
