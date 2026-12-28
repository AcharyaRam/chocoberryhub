import { Cone } from "@/components/ending/Cone";
import { Makers } from "@/components/ending/Makers";
import { Tonight } from "@/components/ending/Tonight";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { OPENING_SCRIPT } from "@/components/opening/intro";
import { Opening } from "@/components/opening/Opening";
import { DessertGrid } from "@/components/range/DessertGrid";
import { PureLine } from "@/components/range/PureLine";

/** Everything after DessertGrid is Phase D. Once approved it moves to the home page and this goes. */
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
