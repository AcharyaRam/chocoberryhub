/** The strawberry of the logo's world as one flat shape: the loading screen, and behind the menu's names. */
const BODY = "M100 58C136 38 184 60 186 106C188 154 138 236 104 242C70 240 14 156 14 106C14 60 62 38 100 58Z";
const LEAF =
  "M97 50C96 34 104 20 118 10L124 15C113 25 107 36 108 50C122 34 146 34 162 46C146 50 140 58 136 70C122 64 110 64 100 78C90 64 80 64 66 70C62 58 56 50 40 46C58 34 82 34 97 50Z";
const seeds = [
  [58, 98], [100, 98], [142, 98], [36, 122], [79, 122], [121, 122], [164, 122], [58, 148], [100, 146], [142, 148],
  [78, 172], [122, 172], [100, 198],
];

/** Both shapes, for a clipPath or to fill. A chocolate line parts leaf from fruit. */
export const EmblemShape = () => (
  <>
    <path d={BODY} />
    <path d={LEAF} />
  </>
);

/** What is cut out of it: the line under the leaf, and the seeds. */
export const EmblemMarks = ({ color }: { color: string }) => (
  <>
    <path fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round" d="M40 46C56 50 62 58 66 70C80 64 90 64 100 78C110 64 122 64 136 70C140 58 146 50 162 46" />
    {seeds.map(([x, y]) => (
      <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="2.3" ry="3.8" fill={color} />
    ))}
  </>
);
