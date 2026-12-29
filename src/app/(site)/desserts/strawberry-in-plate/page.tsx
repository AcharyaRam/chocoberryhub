import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("strawberry-in-plate");

export default function Page() {
  return <DessertPage slug="strawberry-in-plate" />;
}
