import { Makers } from "@/components/home/Makers";
import { Visit } from "@/components/home/Visit";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { OPENING_SCRIPT } from "@/components/opening/intro";
import { Opening } from "@/components/opening/Opening";
import { DessertGrid } from "@/components/range/DessertGrid";
import { MakeYours } from "@/components/range/MakeYours";
import { PureLine } from "@/components/range/PureLine";

/** New as far as the eight desserts. Everything below them is the current home page. */
export default function PreviewHome() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <OpeningLoader />
      <main>
        <Opening />
        <PureLine />
        <DessertGrid />
        <MakeYours />
        <Makers />
        <Visit />
      </main>
    </>
  );
}
