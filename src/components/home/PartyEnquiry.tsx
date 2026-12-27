"use client";

import { useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { orders, whatsappUrl } from "@/data/stall";
import { partyMessage, partyProblems, todayAt, type Party } from "@/lib/order";
import { useNight } from "@/lib/useNight";

/** Asks about a party in WhatsApp. Nothing is booked until Krupa replies. */
export function PartyEnquiry() {
  const formRef = useRef<HTMLDivElement>(null);
  const { night, minute } = useNight();
  const [party, setParty] = useState<Party>({ date: "", people: "", name: "", note: "" });
  const [tried, setTried] = useState(false);
  const [opened, setOpened] = useState("");

  const today = minute === null ? "" : todayAt(minute);
  const problems = partyProblems(party, today);
  const wrong = Object.keys(problems) as (keyof Party)[];
  const message = wrong.length === 0 ? partyMessage(party) : "";

  const field = (name: keyof Party) => ({
    id: `party-${name}`,
    value: party[name],
    problem: tried ? problems[name] : undefined,
    onChange: (event: { target: { value: string } }) =>
      setParty({ ...party, [name]: event.target.value }),
  });

  return (
    <div
      id="party"
      ref={formRef}
      className="gutter grid scroll-mt-24 gap-x-[7vw] gap-y-10 pt-20 sm:pt-28 beside:grid-cols-[1fr_1.1fr]"
    >
      <div>
        <h3 className="headline [--size:clamp(2.4rem,10.4vw,5rem)] beside:[--size:clamp(2.6rem,5vw,6.5rem)]">
          Planning a party?
        </h3>
        <p className="mt-4 max-w-[32rem] text-xl leading-snug text-pretty sm:text-2xl sm:leading-snug">
          Tell us when and how many. {orders.name} will reply in WhatsApp. Nothing is booked until
          then.
        </p>
      </div>
      <div>
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          <Field label="Date" type="date" min={today || undefined} {...field("date")} />
          <Field
            label="How many people"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            {...field("people")}
          />
          <Field label="Your name" autoComplete="given-name" maxLength={60} {...field("name")} />
          <Field label="Note" optional maxLength={300} {...field("note")} />
        </div>
        <ButtonLink
          href={message ? whatsappUrl(message) : whatsappUrl("")}
          target="_blank"
          rel="noopener"
          className="mt-9 max-sm:w-full"
          onClick={(event) => {
            setTried(true);
            if (wrong.length === 0) return setOpened(message);
            event.preventDefault();
            formRef.current?.querySelector<HTMLElement>(`#party-${wrong[0]}`)?.focus();
          }}
        >
          Ask on WhatsApp
        </ButtonLink>
        <p role="status" className="mt-5 text-lg leading-snug font-bold empty:hidden">
          {opened !== "" && opened === message
            ? "Remember to press send in WhatsApp. We only hear from you once you do."
            : ""}
        </p>
        {night && !night.open && (
          <p className="mt-5 text-lg leading-snug">
            We’re closed right now. Send it anyway and we’ll reply after 10 PM.
          </p>
        )}
      </div>
    </div>
  );
}
