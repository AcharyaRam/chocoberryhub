import type { StaticImageData } from "next/image";
import berrySmall from "@/components/opening/pictures/berry-small.webp";
import brownieBowlDark from "@/components/product/pictures/brownie-bowl-dark.webp";
import brownieBowlWhite from "@/components/product/pictures/brownie-bowl-white.webp";
import brownieWaffleBowlDark from "@/components/product/pictures/brownie-waffle-bowl-dark.webp";
import brownieWaffleBowlWhite from "@/components/product/pictures/brownie-waffle-bowl-white.webp";
import brownieWaffleConeDark from "@/components/product/pictures/brownie-waffle-cone-dark.webp";
import brownieWaffleConeWhite from "@/components/product/pictures/brownie-waffle-cone-white.webp";
import chocoChips from "@/components/product/pictures/choco-chips.webp";
import gems from "@/components/product/pictures/gems.webp";
import strawberryBowlDark from "@/components/product/pictures/strawberry-bowl-dark.webp";
import strawberryBowlDouble from "@/components/product/pictures/strawberry-bowl-double.webp";
import strawberryBowlTriple from "@/components/product/pictures/strawberry-bowl-triple.webp";
import strawberryBowlWhite from "@/components/product/pictures/strawberry-bowl-white.webp";
import strawberryConeDark from "@/components/product/pictures/strawberry-cone-dark.webp";
import strawberryConeDouble from "@/components/product/pictures/strawberry-cone-double.webp";
import strawberryConeTriple from "@/components/product/pictures/strawberry-cone-triple.webp";
import strawberryConeWhite from "@/components/product/pictures/strawberry-cone-white.webp";
import strawberryInGlassDark from "@/components/product/pictures/strawberry-in-glass-dark.webp";
import strawberryInGlassWhite from "@/components/product/pictures/strawberry-in-glass-white.webp";
import strawberryInPlateTriple from "@/components/product/pictures/strawberry-in-plate-triple.webp";
import brownieBowl from "@/components/range/pictures/brownie-bowl.webp";
import brownieWaffleBowl from "@/components/range/pictures/brownie-waffle-bowl.webp";
import brownieWaffleCone from "@/components/range/pictures/brownie-waffle-cone.webp";
import fruitDishPlatter from "@/components/range/pictures/fruit-dish-platter.webp";
import strawberryBowl from "@/components/range/pictures/strawberry-bowl.webp";
import strawberryCone from "@/components/range/pictures/strawberry-cone.webp";
import strawberryInGlass from "@/components/range/pictures/strawberry-in-glass.webp";
import strawberryInPlate from "@/components/range/pictures/strawberry-in-plate.webp";
import type { StoreProduct } from "./store-types";

export type ResolvedImage = {
  src: string;
  width: number;
  height: number;
  isFallback?: boolean;
};

export const STATIC_IMAGES: Record<string, StaticImageData> = {
  "static:range/brownie-bowl": brownieBowl,
  "static:range/brownie-waffle-cone": brownieWaffleCone,
  "static:range/brownie-waffle-bowl": brownieWaffleBowl,
  "static:range/strawberry-cone": strawberryCone,
  "static:range/strawberry-bowl": strawberryBowl,
  "static:range/strawberry-in-glass": strawberryInGlass,
  "static:range/strawberry-in-plate": strawberryInPlate,
  "static:range/fruit-dish-platter": fruitDishPlatter,
  "static:product/brownie-bowl-dark": brownieBowlDark,
  "static:product/brownie-bowl-white": brownieBowlWhite,
  "static:product/brownie-waffle-cone-dark": brownieWaffleConeDark,
  "static:product/brownie-waffle-cone-white": brownieWaffleConeWhite,
  "static:product/brownie-waffle-bowl-dark": brownieWaffleBowlDark,
  "static:product/brownie-waffle-bowl-white": brownieWaffleBowlWhite,
  "static:product/strawberry-cone-dark": strawberryConeDark,
  "static:product/strawberry-cone-white": strawberryConeWhite,
  "static:product/strawberry-cone-double": strawberryConeDouble,
  "static:product/strawberry-cone-triple": strawberryConeTriple,
  "static:product/strawberry-bowl-dark": strawberryBowlDark,
  "static:product/strawberry-bowl-white": strawberryBowlWhite,
  "static:product/strawberry-bowl-double": strawberryBowlDouble,
  "static:product/strawberry-bowl-triple": strawberryBowlTriple,
  "static:product/strawberry-in-glass-dark": strawberryInGlassDark,
  "static:product/strawberry-in-glass-white": strawberryInGlassWhite,
  "static:product/strawberry-in-plate-triple": strawberryInPlateTriple,
  "static:extra/choco-chips": chocoChips,
  "static:extra/gems": gems,
  "static:extra/strawberry": berrySmall,
};

const STAND_IN_OPTION: Record<string, string> = { double: "dark", triple: "white" };

export function resolveImageUrl(imageUrl: string | null | undefined): ResolvedImage {
  if (imageUrl && STATIC_IMAGES[imageUrl]) {
    const img = STATIC_IMAGES[imageUrl];
    return { src: img.src, width: img.width, height: img.height };
  }
  if (imageUrl && imageUrl.trim() !== "") {
    return { src: imageUrl.trim(), width: 800, height: 800 };
  }
  return { src: berrySmall.src, width: berrySmall.width, height: berrySmall.height, isFallback: true };
}

/** Resolves the best display image for a product card (main image or first enabled variant). */
export function resolveProductCardImage(product: StoreProduct): ResolvedImage {
  if (product.imageUrl) return resolveImageUrl(product.imageUrl);
  const firstWithImage = product.variants.find((v) => v.isEnabled && v.imageUrl) ?? product.variants.find((v) => v.imageUrl);
  if (firstWithImage?.imageUrl) return resolveImageUrl(firstWithImage.imageUrl);
  return resolveImageUrl(null);
}

/**
 * Resolves the picture for a specific product + chosen chocolate/option.
 * Preserves the original fallback behavior (e.g. Brownie Bowl double/triple -> dark/white)
 * while respecting any uploaded product/variant images.
 */
export function resolveProductVariantPicture(
  product: StoreProduct,
  wantedKey: string,
): { image: ResolvedImage; shownOptionKey?: string } {
  const enabledVariants = product.variants.filter((v) => v.isEnabled);
  const exact = enabledVariants.find((v) => v.optionKey === wantedKey) ?? product.variants.find((v) => v.optionKey === wantedKey);
  if (exact?.imageUrl) {
    return { image: resolveImageUrl(exact.imageUrl), shownOptionKey: exact.optionKey };
  }

  // Built-in stand-in chocolate if the exact variant has no image of its own
  const standInKey = STAND_IN_OPTION[wantedKey];
  if (standInKey) {
    const standInVariant = product.variants.find((v) => v.optionKey === standInKey && v.imageUrl);
    if (standInVariant?.imageUrl) {
      return { image: resolveImageUrl(standInVariant.imageUrl), shownOptionKey: standInVariant.optionKey };
    }
  }

  if (product.imageUrl) {
    const firstImgVariant = product.variants.find((v) => v.imageUrl === product.imageUrl);
    return {
      image: resolveImageUrl(product.imageUrl),
      shownOptionKey: firstImgVariant?.optionKey ?? (product.kind === "fruit" ? undefined : product.variants[0]?.optionKey),
    };
  }

  const anyVariantWithImg = enabledVariants.find((v) => v.imageUrl) ?? product.variants.find((v) => v.imageUrl);
  if (anyVariantWithImg?.imageUrl) {
    return { image: resolveImageUrl(anyVariantWithImg.imageUrl), shownOptionKey: anyVariantWithImg.optionKey };
  }

  return { image: resolveImageUrl(null) };
}
