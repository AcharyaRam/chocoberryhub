import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("strawberry-in-glass");

export default function Page() {
  return <DessertPage slug="strawberry-in-glass" />;
}
