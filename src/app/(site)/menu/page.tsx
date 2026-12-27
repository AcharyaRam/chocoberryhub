import type { Metadata } from "next";
import { MenuBoard } from "@/components/menu/MenuBoard";
import { OpenTonight } from "@/components/menu/OpenTonight";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Brownie, strawberry and fruit desserts in milk, dark, white, double and triple chocolate, with every price.",
};

export default function MenuPage() {
  return (
    <main>
      <section data-ground="pink" className="bg-pink pt-28 pb-10 sm:pt-32">
        <h1 className="headline gutter text-berry [--size:clamp(2rem,10.6vw,6rem)] beside:[--size:min(7.6vw,17svh)]">
          <span className="block">Eight desserts,</span> five chocolates.
        </h1>
        <MenuBoard />
      </section>
      <OpenTonight />
    </main>
  );
}
