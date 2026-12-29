"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { Blot, Heart } from "@/components/brand/Doodles";
import { useOrderCatalog, useStoreData } from "@/components/layout/StoreProvider";
import strawberry from "@/components/opening/pictures/berry-small.webp";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PouringPanel, type Panel } from "@/components/ui/PouringPanel";
import { Price } from "@/components/ui/Price";
import { emptyCart, markAsked, useAsked, useCart } from "@/lib/cart";
import { keyOf, MOST, orderMessage, totalOfCart } from "@/lib/order";
import { registerPanel } from "@/lib/panels";
import { useNight } from "@/lib/useNight";
import { CartRow } from "./CartRow";
import css from "./cart.module.css";
import { SendOrder } from "./SendOrder";

/**
 * "Your order": what was picked, the total, and one button that writes it all
 * into WhatsApp. The site cannot take payment or know whether the message was
 * sent, and says so.
 */
export function CartPanel() {
  const panelRef = useRef<Panel>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const catalog = useOrderCatalog();
  const { settings } = useStoreData();
  const items = useCart(catalog);
  const { night } = useNight();
  const asked = useAsked();

  const close = () => panelRef.current?.close();
  const toHeading = () => headingRef.current?.focus();
  const forget = useCallback(() => markAsked(""), []);
  useEffect(() => registerPanel("cart", () => panelRef.current?.open()), []);

  const total = totalOfCart(items, catalog);
  /** WhatsApp was opened with exactly this order. */
  const waiting = asked !== "" && asked === orderMessage(items, catalog);

  return (
    <PouringPanel
      ref={panelRef}
      label="Your order"
      ground="cream"
      color="var(--color-cream)"
      side
      onClosed={forget}
    >
      <div className="flex min-h-full flex-col px-5 sm:px-8">
        <div className="flex h-19 shrink-0 items-center justify-between">
          <h2 ref={headingRef} tabIndex={-1} className="headline text-berry whitespace-nowrap outline-none [--size:clamp(2.1rem,9.6vw,2.9rem)]">
            Your order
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
              <ButtonLink href="/desserts" onClick={close}>
                See the desserts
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
            {items.some(({ quantity }) => quantity >= MOST) && (
              <p className="mt-4 text-lg leading-snug">
                {MOST} of one dessert is the most here. For more,{" "}
                <Link href="/parties" onClick={close} className="font-extrabold underline underline-offset-4">
                  ask for a party order
                </Link>
                .
              </p>
            )}
            <p data-rise className="mt-6 mb-8 text-lg leading-snug">
              Pick up from the stall. Your order is confirmed once {settings.ordersContactName} replies in
              WhatsApp, where you also agree how to pay.
              {night && !night.open && (
                <strong className="mt-3 block font-extrabold">
                  {settings.closedNote || "We’re closed right now. Send your order and we’ll reply when we open."}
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
                        forget();
                        toHeading();
                      }}
                    >
                      Yes, I sent it
                    </Button>
                    <SendOrder kind="quiet">Open WhatsApp again</SendOrder>
                  </div>
                </div>
              ) : (
                <SendOrder className="w-full shallow:w-auto shallow:flex-1" />
              )}
            </div>
          </>
        )}
      </div>
    </PouringPanel>
  );
}
