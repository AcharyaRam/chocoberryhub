"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";

/** Nothing of the panel or its form is fetched until someone asks for it. */
const PartyPanel = dynamic(() => import("./PartyPanel"), { ssr: false });

export function PlanParty() {
  /** Counts the presses, so the same panel opens again. */
  const [asked, setAsked] = useState(0);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setAsked((times) => times + 1)}>
        Plan a party
      </Button>
      {/* Outside the paper it was opened from, whose styles it should not take. */}
      {asked > 0 && createPortal(<PartyPanel asked={asked} />, document.body)}
    </>
  );
}
