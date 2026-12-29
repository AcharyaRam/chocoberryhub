import type { ReactNode } from "react";

type Props = { className?: string };

/** Small signs beside contact lines, in the footer and the menu: cream on a slightly uneven spot of strawberry. */
function Icon({ children, className }: Props & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path
        fill="var(--color-berry)"
        d="M24 1C31 .5 38 3.5 42.5 9C47 14.5 48 21 47 28C46 35 41.5 41 35.5 44.500C29 48 20.5 48 14 45C7 41.5 2 35.5 1 28C0 20 2 13 7.5 7.500C12 3 18 1.3 24 1Z"
      />
      <g fill="none" stroke="var(--color-cream)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

export const Instagram = (props: Props) => (
  <Icon {...props}>
    <rect x="12.5" y="12.5" width="23" height="23" rx="7" />
    <circle cx="24" cy="24" r="5.6" />
    <circle cx="30.7" cy="17.3" r="1.7" fill="var(--color-cream)" stroke="none" />
  </Icon>
);

export const Call = (props: Props) => (
  <Icon {...props}>
    <path d="M17.5 12.500L21 19L18 22C19.5 25.5 22.5 28.5 26 30L29 27L35.5 30.500C35.5 33.5 33.5 35.5 30.5 35.500C21 34.5 13.5 27 12.5 17.500C12.5 14.5 14.5 12.5 17.5 12.500Z" />
  </Icon>
);

export const Place = (props: Props) => (
  <Icon {...props}>
    <path d="M24 37.500C18 31 14.5 26.5 14.5 21C14.5 15.5 18.7 11.5 24 11.500S33.5 15.5 33.5 21C33.5 26.5 30 31 24 37.500Z" />
    <circle cx="24" cy="21" r="2" fill="var(--color-cream)" />
  </Icon>
);

export const Clock = (props: Props) => (
  <Icon {...props}>
    <circle cx="24" cy="24" r="12" />
    <path d="M24 17V24.500L28.5 27.5" />
  </Icon>
);
