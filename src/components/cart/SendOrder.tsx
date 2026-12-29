"use client";

import type { ReactNode } from "react";
import { useOrderCatalog, useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { markAsked, useCart } from "@/lib/cart";
import { orderMessage } from "@/lib/order";
import { buildWhatsappUrl } from "@/lib/store-types";

type Props = {
  kind?: "main" | "quiet";
  className?: string;
  /** Once WhatsApp is on its way: put away whatever this button is in. */
  onSend?: () => void;
  children?: ReactNode;
};

/** Opens WhatsApp with the whole order written. All that is left is to press send there. */
export function SendOrder({ kind, className, onSend, children = "Send on WhatsApp" }: Props) {
  const catalog = useOrderCatalog();
  const { settings } = useStoreData();
  const items = useCart(catalog);
  if (items.length === 0) return null;
  const message = orderMessage(items, catalog);
  return (
    <ButtonLink
      kind={kind}
      href={buildWhatsappUrl(settings.whatsappPhone, message)}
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
