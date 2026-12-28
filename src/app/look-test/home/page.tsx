import { Cone } from "@/components/ending/Cone";
import { Makers } from "@/components/ending/Makers";
import { Tonight } from "@/components/ending/Tonight";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { OPENING_SCRIPT } from "@/components/opening/intro";
import { Opening } from "@/components/opening/Opening";
import { DessertGrid } from "@/components/range/DessertGrid";
import { PureLine } from "@/components/range/PureLine";

/** The redesigned home page, complete. The current one is untouched until the owner approves the swap. */
export default function PreviewHome() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <OpeningLoader />
      <main>
        <Opening />
        <PureLine />
        <DessertGrid />
        <Cone />
        <Makers />
        <Tonight />
      </main>
    </>
  );
}
