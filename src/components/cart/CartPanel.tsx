"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Blot, Heart } from "@/components/brand/Doodles";
import strawberry from "@/components/opening/pictures/berry-small.webp";
import { placeholder } from "@/components/range/pictures";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PouringPanel, type Panel } from "@/components/ui/PouringPanel";
import { Price } from "@/components/ui/Price";
import { orders, whatsappUrl } from "@/data/stall";
import { emptyCart, useCart } from "@/lib/cart";
import { keyOf, MOST, orderMessage, totalOfCart } from "@/lib/order";
import { openParty, registerPanel } from "@/lib/panels";
import { useNight } from "@/lib/useNight";
import { CartRow } from "./CartRow";
import css from "./cart.module.css";

/**
 * The cart, and the order it becomes. The site cannot take payment or know
 * whether the message was sent, and says so.
 */
export function CartPanel() {
  const panelRef = useRef<Panel>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const items = useCart();
  const { night } = useNight();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [nameless, setNameless] = useState(false);
  /** WhatsApp was opened with exactly this message. */
  const [opened, setOpened] = useState("");

  const close = () => panelRef.current?.close();
  const toHeading = () => headingRef.current?.focus();
  const forget = useCallback(() => setOpened(""), []);
  useEffect(() => registerPanel("cart", () => panelRef.current?.open()), []);

  const message = items.length > 0 ? orderMessage(items, { name, note }) : "";
  const total = totalOfCart(items);
  const waiting = opened !== "" && opened === message;

  return (
    <PouringPanel
      ref={panelRef}
      label="Your cart"
      ground="cream"
      color="var(--color-cream)"
      gloss="var(--color-shine-white)"
      seed={23}
      side
      onClosed={forget}
    >
      <div className="flex min-h-full flex-col px-5 sm:px-8">
        <div className="flex h-19 shrink-0 items-center justify-between">
          <h2 ref={headingRef} tabIndex={-1} className="headline text-berry whitespace-nowrap outline-none [--size:clamp(2.1rem,9.6vw,2.9rem)]">
            Your cart
          </h2>
          <Button kind="quiet" className="min-h-12! px-6!" onClick={close}>
            Close
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-6 pb-19">
            <div data-rise>
              {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
              <img src={strawberry.src} width={strawberry.width} height={strawberry.height} alt="" loading="lazy" className="h-auto w-44 -rotate-6" />
            </div>
            <p data-rise className="text-2xl leading-snug font-medium">
              Nothing in here yet.
            </p>
            <p data-rise className={css.hand}>
              Because every bite is
              <br />a little piece of happiness
              <Heart className={css.heart} order={2} />
            </p>
            <div data-rise>
              <ButtonLink href="/menu" onClick={close}>
                See the menu
              </ButtonLink>
            </div>
          </div>
        ) : (
          <>
            <ul>
              {items.map((item) => (
                <CartRow key={keyOf(item)} item={item} onLeave={close} onRemove={toHeading} />
              ))}
            </ul>
            {placeholder && <p className="mt-3 text-base">Placeholder pictures, until our photographs arrive.</p>}
            {items.some(({ quantity }) => quantity >= MOST) && (
              <p className="mt-4 text-lg leading-snug">
                {MOST} of one dessert is the most here. For more,{" "}
                <button
                  type="button"
                  aria-haspopup="dialog"
                  className="cursor-pointer font-extrabold underline underline-offset-4"
                  onClick={() => {
                    close();
                    openParty();
                  }}
                >
                  ask for a party order
                </button>
                .
              </p>
            )}
            <div data-rise className="mt-8 grid gap-7">
              <Field
                ref={nameRef}
                id="cart-name"
                label="Your name"
                autoComplete="given-name"
                maxLength={60}
                value={name}
                problem={nameless ? "Please add your name, so we know whose order it is." : undefined}
                onChange={(event) => {
                  setName(event.target.value);
                  if (event.target.value.trim()) setNameless(false);
                }}
              />
              <Field
                id="cart-note"
                label="Note"
                optional
                maxLength={300}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
            <p data-rise className="mt-7 mb-8 text-lg leading-snug">
              Pick up from the stall. Your order is confirmed once {orders.name} replies in
              WhatsApp, where you also agree how to pay.
              {night && !night.open && (
                <strong className="mt-3 block font-extrabold">
                  We’re closed right now. Send your order and we’ll reply after 10 PM.
                </strong>
              )}
            </p>
            <div
              data-ground="chocolate"
              className={`sticky bottom-0 -mx-5 mt-auto border-t-10 border-coat-milk bg-chocolate px-5 pt-3 pb-5 text-cream sm:-mx-8 sm:px-8 ${
                waiting ? "" : "shallow:flex shallow:items-center shallow:gap-6 shallow:py-3"
              }`}
            >
              <div className="flex items-center justify-between gap-4 pb-4 shallow:pb-0">
                <span className="text-2xl leading-none font-extrabold">Total</span>
                <span role="status">
                  <span key={total} className={css.total}>
                    <Blot>
                      <Price amount={total} />
                    </Blot>
                  </span>
                </span>
              </div>
              {waiting ? (
                <div role="status">
                  <p className="pb-4 text-lg leading-snug">
                    <strong className="font-extrabold">Did you press send in WhatsApp?</strong> We
                    only get your order once you do.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      onClick={() => {
                        emptyCart();
                        setNote("");
                        forget();
                        toHeading();
                      }}
                    >
                      Yes, clear my cart
                    </Button>
                    <ButtonLink kind="quiet" href={whatsappUrl(message)} target="_blank" rel="noopener">
                      Open it again
                    </ButtonLink>
                  </div>
                </div>
              ) : (
                <ButtonLink
                  href={whatsappUrl(message)}
                  target="_blank"
                  rel="noopener"
                  className="w-full shallow:w-auto shallow:flex-1"
                  onClick={(event) => {
                    if (!name.trim()) {
                      event.preventDefault();
                      setNameless(true);
                      nameRef.current?.focus();
                      nameRef.current?.scrollIntoView({ block: "start" });
                      return;
                    }
                    setOpened(message);
                  }}
                >
                  Send order on WhatsApp
                </ButtonLink>
              )}
            </div>
          </>
        )}
      </div>
    </PouringPanel>
  );
}
