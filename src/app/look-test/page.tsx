import { ConeShow } from "@/components/look-test/ConeShow";
import { Hero } from "@/components/look-test/Hero";

/** Headline style 1: the brand's own lettering. */
export default function LookTest() {
  return (
    <main>
      <Hero style="one" />
      <ConeShow style="one" />
    </main>
  );
}
