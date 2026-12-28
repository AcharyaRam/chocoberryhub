import { NothingHere } from "@/components/layout/NothingHere";
import SiteLayout from "./(site)/layout";

/** Any address that matches nothing lands here, so it brings the site around it. */
export default function NotFound() {
  return (
    <SiteLayout>
      <NothingHere />
    </SiteLayout>
  );
}
