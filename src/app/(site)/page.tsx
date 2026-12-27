import { Statement } from "@/components/home/Statement";
import { Story } from "@/components/home/Story";
import { Loader } from "@/components/layout/Loader";
import { INTRO_SCRIPT } from "@/lib/intro";

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <Loader />
      <main>
        <Story />
        <Statement />
      </main>
    </>
  );
}
