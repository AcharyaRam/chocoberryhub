import type { Metadata } from "next";
import { StrawberryDip } from "@/components/three/StrawberryDip";

export const metadata: Metadata = { title: "3D strawberry test | ChocoBerry Hub" };

/** Phase 2: the 3D strawberry on its own, to judge before the home page. */
export default function HeroTest() {
  return (
    <main className="overflow-x-clip">
      <StrawberryDip />
    </main>
  );
}
