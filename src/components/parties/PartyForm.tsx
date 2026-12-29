"use client";

import { useRef, useState, type InputHTMLAttributes } from "react";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { partyMessage, partyProblems, todayAt, type Party } from "@/lib/order";
import { buildWhatsappUrl } from "@/lib/store-types";
import { useNight } from "@/lib/useNight";
import css from "./parties.module.css";

type QuestionProps = InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; problem?: string };

function Question({ id, label, problem, ...rest }: QuestionProps) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        required
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        {...rest}
      />
      {problem && (
        <p id={`${id}-problem`} role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}

/** Two questions, then WhatsApp opens with them answered. Nothing is booked until Krupa replies. */
export function PartyForm() {
  const { settings, content } = useStoreData();
  const form = useRef<HTMLDivElement>(null);
  const { night, minute } = useNight();
  const [party, setParty] = useState<Party>({ date: "", people: "" });
  const [tried, setTried] = useState(false);
  const [opened, setOpened] = useState("");

  const today = minute === null ? "" : todayAt(minute);
  const problems = partyProblems(party, today);
  const wrong = Object.keys(problems) as (keyof Party)[];
  const message = wrong.length === 0 ? partyMessage(party, settings.storeName) : "";

  const question = (name: keyof Party) => ({
    id: `party-${name}`,
    value: party[name],
    problem: tried ? problems[name] : undefined,
    onChange: (event: { target: { value: string } }) => setParty({ ...party, [name]: event.target.value }),
  });

  return (
    <div ref={form} data-ground="cream" className={css.form}>
      <div className={css.paper} />
      <Question label="What day?" type="date" min={today || undefined} {...question("date")} />
      <Question label="How many people?" inputMode="numeric" autoComplete="off" maxLength={4} {...question("people")} />
      <ButtonLink
        href={buildWhatsappUrl(settings.whatsappPhone, message)}
        target="_blank"
        rel="noopener"
        className="w-full"
        onClick={(event) => {
          setTried(true);
          if (message) return setOpened(message);
          event.preventDefault();
          form.current?.querySelector<HTMLElement>(`#party-${wrong[0]}`)?.focus();
        }}
      >
        {content.partiesCtaLabel || "Ask on WhatsApp"}
      </ButtonLink>
      <p role="status" className={css.after}>
        {opened !== "" && opened === message ? (
          <b>Remember to press send in WhatsApp. We only hear from you once you do.</b>
        ) : (
          <>
            {settings.ordersContactName}{" "}
            {content.partiesEnquiryNote || "replies in WhatsApp. Nothing is booked until then."}
            {night && !night.open && " We’re closed right now, so expect a reply when we open."}
          </>
        )}
      </p>
    </div>
  );
}
