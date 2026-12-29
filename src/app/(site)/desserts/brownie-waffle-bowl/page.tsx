import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("brownie-waffle-bowl");

export default function Page() {
  return <DessertPage slug="brownie-waffle-bowl" />;
}
