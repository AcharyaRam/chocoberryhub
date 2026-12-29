export type GroundTheme = "pink" | "cream" | "chocolate" | "wafer" | "berry";

export type ChocolateOption = {
  id: string;
  name: string;
  shortName: string;
  descriptionPhrase: string;
  colorPrimary: string;
  colorSecondary: string | null;
  colorTertiary: string | null;
  ground: GroundTheme;
  sortOrder: number;
  isActive: boolean;
};

export type SizeOption = {
  id: string;
  label: string;
  servings: string;
  sortOrder: number;
  isActive: boolean;
};

export type ProductSizeConfig = {
  id: string;
  label: string;
  servings: string;
  sortOrder: number;
};

export type StoreExtra = {
  id: number;
  name: string;
  defaultPrice: number;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type ProductExtraConfig = {
  extraId: number;
  name: string;
  price: number;
  imageUrl: string | null;
  sortOrder: number;
};

export type StoreVariant = {
  id: number;
  productId: number;
  chocolateId: string | null;
  optionKey: string;
  customLabel: string | null;
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
  sizePrices: Record<string, number>;
  isEnabled: boolean;
  isCustomOption: boolean;
  colorPrimary: string | null;
  colorSecondary: string | null;
  sortOrder: number;
};

export type SceneNote = {
  text: string;
  from: readonly [number, number];
  to: readonly [number, number];
  bow: number;
  side: "left" | "right" | "above";
  upright?:
    | {
        from: readonly [number, number];
        to: readonly [number, number];
        bow: number;
        side: "left" | "right" | "above";
      }
    | false;
};

export type ProductSceneData = {
  name: readonly string[];
  line?: readonly string[];
  notes: readonly SceneNote[];
};

export type StoreProduct = {
  id: number;
  slug: string;
  name: string;
  kind: string;
  about: string;
  imageUrl: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  sizes: ProductSizeConfig[];
  variants: StoreVariant[];
  extras: ProductExtraConfig[];
  scene: ProductSceneData | null;
};

export type MakerContact = {
  name: string;
  phone: string;
};

export type AvailabilityMode = "auto" | "open" | "closed";

export type StoreSettings = {
  storeName: string;
  address: string;
  hoursLabel: string;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  availabilityMode: AvailabilityMode;
  closedNote: string;
  whatsappPhone: string;
  ordersContactName: string;
  instagramHandle: string;
  instagramUrl: string;
  mapsUrl: string;
  fssai: string;
  makers: MakerContact[];
};

export type SiteContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroFormula: string;
  heroTagline: string;
  heroCtaLabel: string;
  heroImageUrl: string;
  statementPrefix: string;
  statementSuffix: string;
  statementNote: string;
  dessertsHeading: string;
  dessertsTagline: string;
  coneEnabled: boolean;
  partyInviteHeading: string;
  partyInviteNote: string;
  partyInviteCta: string;
  partiesHeading: string;
  partiesNote: string;
  partiesImageUrl: string;
  partiesIdeasHeading: string;
  partiesEnquiryNote: string;
  partiesCtaLabel: string;
};

export type StoreData = {
  products: StoreProduct[];
  chocolates: ChocolateOption[];
  sizes: SizeOption[];
  extras: StoreExtra[];
  settings: StoreSettings;
  content: SiteContent;
};

export function priceOfStoreVariant(variant: StoreVariant, sizeId?: string, sizes?: readonly ProductSizeConfig[]): number {
  if (sizes && sizes.length > 0) {
    const target = sizeId && variant.sizePrices[sizeId] !== undefined ? sizeId : sizes[0].id;
    if (variant.sizePrices[target] !== undefined) return variant.sizePrices[target];
  }
  return variant.basePrice;
}

export function variantDisplayName(variant: StoreVariant, chocolates: readonly ChocolateOption[]): string {
  if (variant.customLabel?.trim()) return variant.customLabel.trim();
  const match = chocolates.find((c) => c.id === variant.chocolateId || c.id === variant.optionKey);
  return match?.name ?? variant.optionKey;
}

export function variantShortName(variant: StoreVariant, chocolates: readonly ChocolateOption[]): string {
  if (variant.customLabel?.trim()) return variant.customLabel.trim();
  const match = chocolates.find((c) => c.id === variant.chocolateId || c.id === variant.optionKey);
  return match?.shortName ?? variant.optionKey;
}

export function describeStoreVariant(
  product: StoreProduct,
  variant: StoreVariant,
  chocolates: readonly ChocolateOption[],
): string {
  if (variant.description?.trim()) return variant.description.trim();
  const match = chocolates.find((c) => c.id === variant.chocolateId || c.id === variant.optionKey);
  const phrase = match?.descriptionPhrase ?? `${variantDisplayName(variant, chocolates).toLowerCase()}`;
  return product.about.replace("{chocolate}", phrase);
}

export function startingPriceOfProduct(product: StoreProduct): { from: number; varies: boolean } {
  const enabled = product.variants.filter((v) => v.isEnabled);
  const list = enabled.length > 0 ? enabled : product.variants;
  if (list.length === 0) return { from: 0, varies: false };
  const prices = list.flatMap((variant) => {
    if (product.sizes.length > 0) {
      const sizeVals = product.sizes.map((s) => variant.sizePrices[s.id] ?? variant.basePrice);
      return sizeVals.length > 0 ? sizeVals : [variant.basePrice];
    }
    return [variant.basePrice];
  });
  const from = Math.min(...prices);
  return { from, varies: Math.max(...prices) > from };
}

export function spokenPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  return phone;
}

export function buildCallUrl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `tel:+91${digits}`;
  return `tel:${phone.startsWith("+") ? phone : `+${digits}`}`;
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
