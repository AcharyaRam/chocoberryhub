"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { scenes } from "@/components/product/scenes";
import { chocolateNames, menu } from "@/data/menu";
import { directionsUrl, instagramUrl, orders, stall } from "@/data/stall";
import type { OrderCatalog } from "@/lib/order";
import type { ChocolateOption, StoreData, StoreProduct } from "@/lib/store-types";

const fallbackChocolates: ChocolateOption[] = [
  {
    id: "milk",
    name: chocolateNames.milk,
    shortName: "Milk",
    descriptionPhrase: "milk chocolate",
    colorPrimary: "#8a4420",
    colorSecondary: null,
    colorTertiary: null,
    ground: "pink",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "dark",
    name: chocolateNames.dark,
    shortName: "Dark",
    descriptionPhrase: "dark chocolate",
    colorPrimary: "#37120a",
    colorSecondary: null,
    colorTertiary: null,
    ground: "cream",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "white",
    name: chocolateNames.white,
    shortName: "White",
    descriptionPhrase: "white chocolate",
    colorPrimary: "#f7e6c6",
    colorSecondary: null,
    colorTertiary: null,
    ground: "chocolate",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "double",
    name: chocolateNames.double,
    shortName: "Double",
    descriptionPhrase: "milk & dark chocolate",
    colorPrimary: "#8a4420",
    colorSecondary: "#37120a",
    colorTertiary: null,
    ground: "wafer",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "triple",
    name: chocolateNames.triple,
    shortName: "Triple",
    descriptionPhrase: "milk, dark & white chocolate",
    colorPrimary: "#f7e6c6",
    colorSecondary: "#8a4420",
    colorTertiary: "#37120a",
    ground: "berry",
    sortOrder: 5,
    isActive: true,
  },
];

export const fallbackStoreData: StoreData = {
  chocolates: fallbackChocolates,
  sizes: [
    { id: "regular", label: "Regular", servings: "1 serving", sortOrder: 1, isActive: true },
    { id: "large", label: "Large", servings: "2-3 servings", sortOrder: 2, isActive: true },
  ],
  extras: [
    { id: 1, name: "Strawberries", defaultPrice: 10, imageUrl: "static:extra/strawberry", isActive: true, sortOrder: 1 },
    { id: 2, name: "Choco chips", defaultPrice: 10, imageUrl: "static:extra/choco-chips", isActive: true, sortOrder: 2 },
    { id: 3, name: "Gems", defaultPrice: 10, imageUrl: "static:extra/gems", isActive: true, sortOrder: 3 },
    { id: 4, name: "Strawberry Delight", defaultPrice: 50, imageUrl: "static:extra/strawberry", isActive: true, sortOrder: 4 },
  ],
  products: menu.map((line, i) => ({
    id: i + 1,
    slug: line.slug,
    name: line.name,
    kind: line.kind,
    about: line.about,
    imageUrl: `static:range/${line.slug}`,
    isAvailable: true,
    isFeatured: true,
    sortOrder: i + 1,
    sizes: line.sizes?.map((s, idx) => ({ id: s.id, label: s.label, servings: s.servings, sortOrder: idx + 1 })) ?? [],
    variants: line.variants.map((v, idx) => ({
      id: i * 10 + idx + 1,
      productId: i + 1,
      chocolateId: v.chocolate,
      optionKey: v.chocolate,
      customLabel: v.printedName ?? null,
      description: v.description ?? null,
      imageUrl: v.chocolate === "milk" ? `static:range/${line.slug}` : null,
      basePrice: typeof v.price === "number" ? v.price : v.price.regular,
      sizePrices: typeof v.price === "number" ? {} : v.price,
      isEnabled: true,
      isCustomOption: false,
      colorPrimary: null,
      colorSecondary: null,
      sortOrder: idx + 1,
    })),
    extras: line.extras.map((e, idx) => ({
      extraId: idx + 1,
      name: e.name,
      price: e.price,
      imageUrl: null,
      sortOrder: idx + 1,
    })),
    scene: scenes[line.slug] ?? null,
  })),
  settings: {
    storeName: "ChocoBerry Hub",
    address: stall.address,
    hoursLabel: stall.hours,
    openHour: 22,
    openMinute: 0,
    closeHour: 3,
    closeMinute: 0,
    availabilityMode: "auto",
    closedNote: "We’re closed right now. Send your order and we’ll reply after 10 PM.",
    whatsappPhone: orders.phone,
    ordersContactName: orders.name,
    instagramHandle: stall.instagram,
    instagramUrl,
    mapsUrl: directionsUrl,
    fssai: stall.fssai,
    makers: stall.makers,
  },
  content: {
    heroEyebrow: "Real",
    heroTitle: "Strawberries.",
    heroFormula: "Fresh strawberries + rich chocolate = pure bliss",
    heroTagline: "Real happiness",
    heroCtaLabel: "See the desserts",
    heroImageUrl: "",
    statementPrefix: "Fresh strawberries, covered in rich",
    statementSuffix: "chocolate, for midnight cravings.",
    statementNote: "More strawberries, more happiness",
    dessertsHeading: "Our eight desserts.",
    dessertsTagline: "Because every bite is a little piece of happiness.",
    coneEnabled: true,
    partyInviteHeading: "Planning a party?",
    partyInviteNote: "Party orders accepted",
    partyInviteCta: "Plan a party",
    partiesHeading: "Planning a party?",
    partiesNote: "Party orders accepted",
    partiesImageUrl: "",
    partiesIdeasHeading: "Pick from all eight.",
    partiesEnquiryNote: "replies in WhatsApp. Nothing is booked until then.",
    partiesCtaLabel: "Ask on WhatsApp",
  },
};

const StoreContext = createContext<StoreData>(fallbackStoreData);

export function StoreProvider({ data, children }: { data: StoreData; children: ReactNode }) {
  return <StoreContext value={data}>{children}</StoreContext>;
}

export function useStoreData(): StoreData {
  return useContext(StoreContext);
}

export function useOrderCatalog(): OrderCatalog {
  const { products, chocolates, settings } = useStoreData();
  return useMemo(
    () => ({ products, chocolates, storeName: settings.storeName }),
    [products, chocolates, settings.storeName],
  );
}

export function useStoreProduct(slug: string): StoreProduct | undefined {
  const { products } = useStoreData();
  return useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
}
