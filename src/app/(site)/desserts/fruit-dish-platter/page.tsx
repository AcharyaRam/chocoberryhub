import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("fruit-dish-platter");

export default function Page() {
  return <DessertPage slug="fruit-dish-platter" />;
}
