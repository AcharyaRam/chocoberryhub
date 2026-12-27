import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("strawberry-bowl");

export default function Page() {
  return <DessertPage slug="strawberry-bowl" />;
}
