import { MeltEdge } from "@/components/ui/MeltEdge";
import { PartyEnquiry } from "./PartyEnquiry";
import { callUrl, spokenPhone, stall } from "@/data/stall";

/** The two people behind the counter. The whole row rings them. */
export function Makers() {
  return (
    <section data-ground="berry" className="relative bg-berry pt-52 pb-28 text-cream sm:pt-64 sm:pb-36">
      <MeltEdge color="var(--color-pink)" gloss="var(--color-cream)" drop={140} seed={62} />
      <div className="gutter flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 pb-8">
        <h2 className="text-2xl leading-tight font-extrabold sm:text-4xl">Meet the makers</h2>
        <p className="text-xl leading-tight font-medium sm:text-2xl">Party orders accepted. Call either one, or write to us below.</p>
      </div>
      <ul className="border-t-2 border-cream">
        {stall.makers.map(({ name, phone }) => (
          <li key={phone} className="border-b-2 border-cream">
            <a
              href={callUrl(phone)}
              aria-label={`Call ${name}, ${spokenPhone(phone)}`}
              className="dip gutter flex flex-col gap-4 py-7 -outline-offset-6! active:scale-100! beside:flex-row beside:items-center beside:justify-between beside:py-[3.2vw]"
            >
              <span className="headline [--size:clamp(2.6rem,12.4vw,6rem)] beside:[--size:clamp(3rem,7.6vw,10rem)]">
                {name}
              </span>
              <span className="flex items-center gap-4 text-2xl leading-none font-bold whitespace-nowrap tabular-nums sm:text-3xl beside:text-[clamp(1.5rem,2.5vw,3rem)]">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[1.1em]">
                  <path d="M7 2.5L10 8.5L7.6 10.8C8.8 13.2 10.8 15.2 13.2 16.4L15.5 14L21.5 17V20.2C21.5 21 20.8 21.7 20 21.6C10.5 21 3 13.5 2.4 4C2.3 3.2 3 2.5 3.8 2.5Z" fill="currentColor" />
                </svg>
                {spokenPhone(phone)}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <PartyEnquiry />
    </section>
  );
}
