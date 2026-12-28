import type { StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Dessert } from "@/components/desserts/Dessert";
import { chocolateNames, describe, findLine, priceOf } from "@/data/menu";
import { Blot, Brush, Heart, Underline } from "./Doodles";
import { Logo } from "@/components/brand/Logo";
import css from "./compare.module.css";
import { cone, tops } from "./cone-pictures";
import look from "./look.module.css";
import printedCone from "./pictures/cone-printed.webp";
import brownieBowl from "./pictures/logo-brownie-bowl.webp";
import brownieWaffle from "./pictures/logo-brownie-waffle.webp";
import fruitDish from "./pictures/logo-fruit-dish.webp";
import strawberry from "./pictures/logo-strawberry.webp";

const line = findLine("strawberry-cone");
const milk = line.variants[0];

function Picture({ of, alt, className }: { of: StaticImageData; alt: string; className?: string }) {
  return (
    <picture className={className}>
      <img src={of.src} width={of.width} height={of.height} alt={alt} loading="lazy" />
    </picture>
  );
}

function Way({ name, tag, children, words }: { name: string; tag: string; children: ReactNode; words: string }) {
  return (
    <li>
      <div className={css.shot}>{children}</div>
      <h3>{name}</h3>
      <p className={css.tag}>{tag}</p>
      <p>{words}</p>
    </li>
  );
}

const logos: [StaticImageData, string, string][] = [
  [strawberry, "Both strawberry menus", "Two-colour lettering"],
  [brownieWaffle, "Brownie waffle menu", "One colour, pink HUB"],
  [fruitDish, "Fruit dish menu", "Round badge"],
  [brownieBowl, "Brownie bowl menu", "Different lettering"],
];

const colours = [
  ["pink", "Pink", "Leads. Most backgrounds."],
  ["berry", "Berry", "Headlines and buttons."],
  ["chocolate", "Chocolate", "Reading text, drips and dark sections."],
  ["cream", "Cream", "Support only, so food stands out."],
] as const;

/** Everything the owner has to judge, side by side. */
export function Compare() {
  return (
    <main className={css.sheet}>
      <header className={css.top}>
        <Logo className={css.logo} />
        <h1>Side by side</h1>
        <p>Nothing on this page is decided until you choose.</p>
      </header>

      <section aria-labelledby="ways">
        <h2 id="ways">One cone, four ways</h2>
        <p className={css.lead}>
          The Strawberry Cone with milk chocolate, ₹{priceOf(milk)}, at the same size on the same pink.
        </p>
        <ul className={css.ways}>
          <Way
            name="Drawing"
            tag="On the site now"
            words="Light and clear, but it reads as a cartoon. This is the look you asked to leave behind."
          >
            <Dessert dessert="strawberry-cone" chocolate="milk" />
          </Way>
          <Way
            name="Printed menu picture"
            tag="Cut from your menu"
            words="Already yours, but only 134 dots wide, so it turns soft when enlarged. It is an illustration too, not a photograph."
          >
            <Picture of={printedCone} alt="The milk chocolate cone as printed on the menu" />
          </Way>
          <Way
            name="Studio picture"
            tag="New, made by computer"
            words="Built to follow your printed menu and lit like food photography. All five chocolates match. It is not a photo of a cone you served."
          >
            <Picture of={cone.large} alt="The new studio picture of the milk chocolate cone" />
          </Way>
          <Way
            name="Real photograph"
            tag="Not taken yet"
            words="The most honest choice. One phone photo of a fresh cone, straight on, in front of a plain wall, is enough to compare properly."
          >
            <span className={css.empty}>Your photo goes here</span>
          </Way>
        </ul>
      </section>

      <section aria-labelledby="five" className={css.pink}>
        <h2 id="five">The same cone in every chocolate</h2>
        <ul className={css.five} tabIndex={0} aria-labelledby="five">
          {line.variants.map((variant) => (
            <li key={variant.chocolate}>
              <div className={css.pour}>
                <Picture of={cone.small} alt="" />
                <Picture of={tops[variant.chocolate].small} alt="" className={css.over} />
              </div>
              <h3>{chocolateNames[variant.chocolate]}</h3>
              <Blot>₹{priceOf(variant)}</Blot>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="logo">
        <h2 id="logo">One logo</h2>
        <p className={css.lead}>
          Your five menus carry four different logos. I suggest the one on both strawberry menus. This copy is traced from
          the print, so please send the original file if you have it.
        </p>
        <div className={css.marks}>
          <div style={{ background: "var(--color-pink)" }}>
            <Logo />
          </div>
          <div style={{ background: "var(--color-cream)" }}>
            <Logo />
          </div>
          <div style={{ background: "var(--color-chocolate)" }}>
            <Logo look="sleeve" />
          </div>
        </div>
        <ul className={css.prints}>
          {logos.map(([picture, where, what]) => (
            <li key={where}>
              <Picture of={picture} alt="" />
              <h3>{where}</h3>
              <p>{what}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="letters">
        <h2 id="letters">Two sets of lettering</h2>
        <div className={css.sets}>
          {(["one", "two"] as const).map((style) => (
            <div key={style} className={css.set} data-style={style}>
              <h3>{style === "one" ? "Headline 1: Shrikhand" : "Headline 2: Anek Condensed"}</h3>
              <p className={css.big}>
                Strawberry <span>Cone</span>
              </p>
              <Brush className={css.brush}>Strawberry &amp; Chocolate</Brush>
              <p className={css.reading}>{describe(line, milk)}</p>
              <p className={css.price}>
                <Blot>₹{priceOf(milk)}</Blot>
              </p>
              <p className={`${look.hand} ${css.note}`}>
                Real happiness
                <Underline className={css.noteLine} />
                <Heart className={css.noteHeart} order={1} />
              </p>
              <p className={css.why}>
                {style === "one"
                  ? "Warm, sweet and already yours. Closest to your logo. Long words must be split on phones."
                  : "Louder and more modern. Very large even on phones. Further from your logo, and nearer to other food brands."}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="colours">
        <h2 id="colours">Your colours, with clear jobs</h2>
        <ul className={css.colours}>
          {colours.map(([token, name, job]) => (
            <li key={token} data-colour={token} style={{ "--swatch": `var(--color-${token})` } as CSSProperties}>
              <h3>{name}</h3>
              <p>{job}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
