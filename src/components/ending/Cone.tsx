import { MeltEdge } from "@/components/ui/MeltEdge";
import { ConeShow } from "@/components/look-test/ConeShow";
import look from "@/components/look-test/look.module.css";
import css from "./ending.module.css";

/**
 * The Strawberry Cone from the first look test, brought back as it was at the
 * owner's request. The section itself is untouched; this only sets it under the
 * eight desserts and says plainly that the picture is a stand-in.
 */
export function Cone() {
  return (
    <div id="pick" className={`${look.page} ${css.cone}`}>
      <ConeShow
        style="one"
        note={
          <p className={css.tape}>
            <b>Placeholder</b> Computer-made picture
          </p>
        }
      />
    </div>
  );
}

/** The cone's ground changes with its chocolate, and what melts below it follows. */
export function ConeMelt() {
  return (
    <div className={css.coneMelt}>
      <MeltEdge color="var(--above)" gloss="var(--color-shine-white)" drop={140} seed={62} />
    </div>
  );
}
