import { ViewTransition, type ReactNode } from "react";

/** A dessert with the same slug on the next page grows out of this one. */
export function Travelling({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`dessert-${slug}`} share="travel" default="none">
      {children}
    </ViewTransition>
  );
}
