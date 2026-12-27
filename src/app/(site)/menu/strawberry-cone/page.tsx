import { DessertPage, dessertMetadata } from "@/components/product/DessertPage";

export const metadata = dessertMetadata("strawberry-cone");

export default function Page() {
  return <DessertPage slug="strawberry-cone" />;
}
