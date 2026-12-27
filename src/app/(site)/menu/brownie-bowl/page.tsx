import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("brownie-bowl");

export default function Page() {
  return <DessertPage slug="brownie-bowl" />;
}
