import { describe, menu, nameOf, priceOf, type ProductLine } from "../data/menu.ts";
import { baseUrl } from "../data/site.ts";
import { instagramUrl, orders, stall } from "../data/stall.ts";
import {
  describeStoreVariant,
  priceOfStoreVariant,
  variantDisplayName,
  type StoreData,
  type StoreProduct,
} from "./store-types.ts";

/** What search engines are told, in the shape schema.org asks for. */

const allPrices = menu.flatMap((line) =>
  line.variants.flatMap(({ price }) => (typeof price === "number" ? [price] : Object.values(price))),
);

export function stallListing(data?: StoreData) {
  const address = data?.settings.address || stall.address;
  const parts = address.split(", ");
  const street = parts.length > 2 ? parts.slice(0, -2).join(", ") : parts[0] ?? address;
  const city = parts.at(-1) ?? "Vadodara";
  const area = parts.length >= 2 ? parts.slice(0, -1).join(", ") : street;
  const phone = data?.settings.whatsappPhone || orders.phone;
  const name = data?.settings.storeName || "ChocoBerry Hub";
  const ig = data?.settings.instagramUrl || instagramUrl;
  const prices = data
    ? data.products.flatMap((p) =>
        p.variants.flatMap((v) =>
          p.sizes.length > 0 ? p.sizes.map((s) => priceOfStoreVariant(v, s.id, p.sizes)) : [v.basePrice],
        ),
      )
    : allPrices;
  const minP = prices.length > 0 ? Math.min(...prices) : 100;
  const maxP = prices.length > 0 ? Math.max(...prices) : 350;

  return {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    "@id": `${baseUrl}/#stall`,
    name,
    url: baseUrl,
    image: `${baseUrl}/opengraph-image.jpg`,
    telephone: `+91${phone.replace(/\D/g, "").slice(-10)}`,
    servesCuisine: "Desserts",
    priceRange: `₹${minP} to ₹${maxP}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: area,
      addressLocality: city,
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    // Closing earlier than opening means past midnight.
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "22:00",
      closes: "03:00",
    },
    hasMenu: `${baseUrl}/desserts`,
    sameAs: [ig],
  };
}

function section(line: ProductLine) {
  const url = `${baseUrl}/desserts/${line.slug}`;
  return {
    "@type": "MenuSection",
    name: line.name,
    url,
    hasMenuItem: line.variants.map((variant) => ({
      "@type": "MenuItem",
      name: `${line.name}, ${nameOf(variant)}`,
      description: describe(line, variant),
      offers: (line.sizes ?? [undefined]).map((size) => ({
        "@type": "Offer",
        ...(size && { name: size.label }),
        price: priceOf(variant, size?.id),
        priceCurrency: "INR",
        url,
      })),
    })),
  };
}

function dynamicSection(product: StoreProduct, data: StoreData) {
  const url = `${baseUrl}/desserts/${product.slug}`;
  return {
    "@type": "MenuSection",
    name: product.name,
    url,
    hasMenuItem: product.variants.map((variant) => ({
      "@type": "MenuItem",
      name: `${product.name}, ${variantDisplayName(variant, data.chocolates)}`,
      description: describeStoreVariant(product, variant, data.chocolates),
      offers: (product.sizes.length > 0 ? product.sizes : [undefined]).map((size) => ({
        "@type": "Offer",
        ...(size && { name: size.label }),
        price: priceOfStoreVariant(variant, size?.id, product.sizes),
        priceCurrency: "INR",
        url,
      })),
    })),
  };
}

export const menuListing = (data?: StoreData) => ({
  "@context": "https://schema.org",
  "@type": "Menu",
  name: `${data?.settings.storeName || "ChocoBerry Hub"} menu`,
  url: `${baseUrl}/desserts`,
  inLanguage: "en-IN",
  hasMenuSection: data ? data.products.map((p) => dynamicSection(p, data)) : menu.map(section),
});
