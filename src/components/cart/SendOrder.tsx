"use client";

import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { whatsappUrl } from "@/data/stall";
import { markAsked, useCart } from "@/lib/cart";
import { orderMessage } from "@/lib/order";

type Props = {
  kind?: "main" | "quiet";
  className?: string;
  /** Once WhatsApp is on its way: put away whatever this button is in. */
  onSend?: () => void;
  children?: ReactNode;
};

/** Opens WhatsApp with the whole order written. All that is left is to press send there. */
export function SendOrder({ kind, className, onSend, children = "Send on WhatsApp" }: Props) {
  const items = useCart();
  if (items.length === 0) return null;
  const message = orderMessage(items);
  return (
    <ButtonLink
      kind={kind}
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={() => {
        markAsked(message);
        onSend?.();
      }}
    >
      {children}
    </ButtonLink>
  );
}
