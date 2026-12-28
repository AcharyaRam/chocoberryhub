import { logoShape } from "./logo-shape";

const looks = {
  /** Two colours, as printed at the top of both strawberry menus. */
  colour: ["#4e1a06", "#ce1126", "#4e1a06"],
  /** As printed on the cone sleeves, for dark grounds. */
  sleeve: ["#fbf1e0", "#fbf1e0", "#f9b3bf"],
} as const;

export function Logo({ look = "colour", className }: { look?: keyof typeof looks; className?: string }) {
  const [choco, berry, hub] = looks[look];
  return (
    <svg viewBox={logoShape.box} role="img" aria-label="ChocoBerry Hub" className={className}>
      <path d={logoShape.choco} fill={choco} fillRule="evenodd" />
      <path d={logoShape.berry} fill={berry} fillRule="evenodd" />
      <path d={logoShape.hub} fill={hub} fillRule="evenodd" />
      <path d={logoShape.rules} fill={hub} />
    </svg>
  );
}
