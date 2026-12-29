import { ButtonLink } from "@/components/ui/Button";
import { orders, stall } from "@/data/stall";
import css from "./visit.module.css";

const steps = [
  { name: "Choose", what: "Pick your desserts and your chocolate." },
  { name: "Send", what: `WhatsApp opens with your order written. Press send, and ${orders.name} replies.` },
  { name: "Pick up", what: `Collect it from the stall. ${stall.hours}.` },
];

/** Ordering, in three words. */
export function HowItWorks() {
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
