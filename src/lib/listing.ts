import { describe, menu, nameOf, priceOf, type ProductLine } from "../data/menu.ts";
import { baseUrl } from "../data/site.ts";
import { instagramUrl, orders, stall } from "../data/stall.ts";

/** What search engines are told, in the shape schema.org asks for. */

const allPrices = menu.flatMap((line) =>
  line.variants.flatMap(({ price }) => (typeof price === "number" ? [price] : Object.values(price))),
);

const [building, area, city] = stall.address.split(", ");

export const stallListing = () => ({
  "@context": "https://schema.org",
  "@type": "FoodEstablishment",
  "@id": `${baseUrl}/#stall`,
  name: "ChocoBerry Hub",
  url: baseUrl,
  image: `${baseUrl}/opengraph-image.jpg`,
  telephone: `+91${orders.phone}`,
  servesCuisine: "Desserts",
  priceRange: `₹${Math.min(...allPrices)} to ₹${Math.max(...allPrices)}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${building}, ${area}`,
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
  sameAs: [instagramUrl],
});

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

export const menuListing = () => ({
  "@context": "https://schema.org",
  "@type": "Menu",
  name: "ChocoBerry Hub menu",
  url: `${baseUrl}/desserts`,
  inLanguage: "en-IN",
  hasMenuSection: menu.map(section),
});
