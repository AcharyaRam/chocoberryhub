import { ButtonLink } from "@/components/ui/Button";

/** For an address that does not exist. */
export function NothingHere() {
  return (
    <main>
      <section data-ground="chocolate" className="gutter flex min-h-svh flex-col items-start justify-center gap-6 bg-chocolate py-28 text-cream">
        <h1 className="headline text-pink [--size:clamp(2.7rem,12.4vw,6rem)] beside:[--size:min(9vw,20svh)]">
          Nothing here but crumbs.
        </h1>
        <p className="text-xl sm:text-2xl">This page doesn’t exist, but the desserts do.</p>
        <ButtonLink href="/desserts">See the desserts</ButtonLink>
      </section>
    </main>
  );
}
