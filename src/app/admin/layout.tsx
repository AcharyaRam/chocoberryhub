import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

export const metadata: Metadata = {
  title: "Admin Studio | ChocoBerry Hub",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6ead7] text-sm font-semibold text-chocolate">
          Loading ChocoBerry Hub Admin…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
