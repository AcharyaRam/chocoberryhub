"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { openParty, registerPanel } from "@/lib/panels";

/** Nothing of the panel or its form is fetched until someone asks for it. */
const PartyPanel = dynamic(() => import("./PartyPanel"), { ssr: false });

export function PlanParty() {
  return (
    <Button aria-haspopup="dialog" onClick={openParty}>
      Plan a party
    </Button>
  );
}

/** Waits on every page, because the cart asks for the panel too. */
export function PartyOnCall() {
  /** Counts the requests, so the same panel opens again. */
  const [asked, setAsked] = useState(0);
  useEffect(() => registerPanel("party", () => setAsked((times) => times + 1)), []);
  return asked > 0 && <PartyPanel asked={asked} />;
}
