"use client";

import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import css from "./visit.module.css";

/** Ordering, in three words. */
export function HowItWorks() {
  const { settings } = useStoreData();
  const steps = [
    { name: "Choose", what: "Pick your desserts and your chocolate." },
    { name: "Send", what: `WhatsApp opens with your order written. Press send, and ${settings.ordersContactName} replies.` },
    { name: "Pick up", what: `Collect it from the stall. ${settings.hoursLabel}.` },
  ];

  return (
    <section data-ground="chocolate" className={css.how}>
      <h2>How it works</h2>
      <ol>
        {steps.map(({ name, what }, i) => (
          <li key={name}>
            <span aria-hidden="true" className={css.count}>
              {i + 1}
            </span>
            <div>
              <h3>{name}</h3>
              <p>{what}</p>
            </div>
          </li>
        ))}
      </ol>
      <ButtonLink href="/desserts">See the desserts</ButtonLink>
    </section>
  );
}
