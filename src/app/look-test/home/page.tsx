import { Counter } from "@/components/home/Counter";
import { Makers } from "@/components/home/Makers";
import { Statement } from "@/components/home/Statement";
import { Visit } from "@/components/home/Visit";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { OPENING_SCRIPT } from "@/components/opening/intro";
import { Opening } from "@/components/opening/Opening";

/** Only the opening is new. Everything below it is the current home page. */
export default function PreviewHome() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <OpeningLoader />
      <main>
        <Opening />
        <Statement />
        <Counter />
        <Makers />
        <Visit />
      </main>
    </>
  );
}
