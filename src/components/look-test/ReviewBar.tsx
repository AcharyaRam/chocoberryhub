"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import css from "./look.module.css";

const pages = [
  ["/look-test", "Headline 1"],
  ["/look-test/b", "Headline 2"],
  ["/look-test/compare", "Compare"],
] as const;

/** For the owner to flip between versions. Not part of the design. */
export function ReviewBar() {
  const path = usePathname();
  return (
    <nav aria-label="Look test versions" className={css.review}>
      {pages.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
