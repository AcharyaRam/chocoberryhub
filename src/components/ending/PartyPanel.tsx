"use client";

import { useEffect, useRef } from "react";
import { PartyEnquiry } from "@/components/home/PartyEnquiry";
import { Button } from "@/components/ui/Button";
import { PouringPanel, type Panel } from "@/components/ui/PouringPanel";
import css from "./ending.module.css";

/** The existing party form, with its own questions and message, in a panel. */
export default function PartyPanel({ asked }: { asked: number }) {
  const panel = useRef<Panel>(null);
  useEffect(() => panel.current?.open(), [asked]);
  return (
    <PouringPanel
      ref={panel}
      label="Plan a party"
      ground="chocolate"
      color="var(--color-chocolate)"
      gloss="var(--color-coat-milk)"
      seed={18}
    >
      <div className={css.partyPanel}>
        <div className={css.partyTop}>
          <Button className="min-h-12! px-6!" onClick={() => panel.current?.close()}>
            Close
          </Button>
        </div>
        <div data-rise>
          <PartyEnquiry />
        </div>
      </div>
    </PouringPanel>
  );
}
