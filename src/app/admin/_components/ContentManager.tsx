"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { SiteContent, StoreProduct } from "@/lib/store-types";
import { ImageUploader } from "./ImageUploader";
import { useToast } from "./ToastContext";

export function ContentManager({
  initialContent,
  initialProducts,
}: {
  initialContent: SiteContent;
  initialProducts: StoreProduct[];
}) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const { notify } = useToast();

  const updateField = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  const toggleFeatured = async (product: StoreProduct) => {
    setTogglingId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quickToggle: true, isFeatured: !product.isFeatured }),
      });
      const json = (await res.json()) as { product?: StoreProduct; error?: string };
      if (!res.ok || !json.product) {
        notify(json.error || "Unable to update featured status.", "error");
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === product.id ? json.product! : p)));
      notify(`${product.name} ${json.product.isFeatured ? "featured on homepage" : "removed from homepage grid"}.`);
    } finally {
      setTogglingId(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const json = (await res.json()) as { content?: SiteContent; error?: string };
      if (!res.ok || !json.content) {
        notify(json.error || "Failed to save site content.", "error");
        return;
      }
      setContent(json.content);
      notify("Homepage & Parties content saved.");
    } catch {
      notify("Network error while saving content.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Homepage Hero */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-chocolate">Homepage Hero Section</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Hero Eyebrow Word</label>
            <input
              type="text"
              value={content.heroEyebrow}
              onChange={(e) => updateField("heroEyebrow", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Hero Headline</label>
            <input
              type="text"
              value={content.heroTitle}
              onChange={(e) => updateField("heroTitle", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Formula Line</label>
            <input
              type="text"
              value={content.heroFormula}
              onChange={(e) => updateField("heroFormula", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Handwritten Tagline</label>
            <input
              type="text"
              value={content.heroTagline}
              onChange={(e) => updateField("heroTagline", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Hero Button Label</label>
            <input
              type="text"
              value={content.heroCtaLabel}
              onChange={(e) => updateField("heroCtaLabel", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <ImageUploader
              label="Custom Hero Strawberry Image (optional)"
              value={content.heroImageUrl || null}
              onChange={(nextUrl) => updateField("heroImageUrl", nextUrl ?? "")}
            />
          </div>
        </div>
      </section>

      {/* Homepage Statement & Desserts Grid */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-chocolate">Homepage Statement &amp; Desserts Section</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Statement Prefix (before rotating chocolate block)</label>
            <input
              type="text"
              value={content.statementPrefix}
              onChange={(e) => updateField("statementPrefix", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Statement Suffix (after rotating chocolate block)</label>
            <input
              type="text"
              value={content.statementSuffix}
              onChange={(e) => updateField("statementSuffix", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Statement Handwritten Note</label>
            <input
              type="text"
              value={content.statementNote}
              onChange={(e) => updateField("statementNote", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Desserts Grid Heading</label>
            <input
              type="text"
              value={content.dessertsHeading}
              onChange={(e) => updateField("dessertsHeading", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Desserts Closing Tagline</label>
            <input
              type="text"
              value={content.dessertsTagline}
              onChange={(e) => updateField("dessertsTagline", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-chocolate md:col-span-2">
            <input
              type="checkbox"
              checked={content.coneEnabled}
              onChange={(e) => updateField("coneEnabled", e.target.checked)}
              className="size-4 accent-berry"
            />
            Show interactive Strawberry Cone showcase section on homepage
          </label>
        </div>

        {/* Featured products quick toggle */}
        <div className="mt-6 border-t border-chocolate/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-chocolate">Featured Desserts on Homepage</h3>
              <p className="text-xs text-chocolate/70">
                Choose which available desserts appear in the homepage grid.
              </p>
            </div>
            <Link href="/admin/products" className="text-xs font-bold text-berry hover:underline">
              Reorder products →
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={togglingId === p.id}
                onClick={() => void toggleFeatured(p)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  p.isFeatured
                    ? "border-berry bg-pink text-berry"
                    : "border-chocolate/20 bg-[#fffaf2] text-chocolate/70"
                }`}
              >
                {p.isFeatured ? "★ " : "☆ "}
                {p.name}
                {!p.isAvailable && " (Hidden)"}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Homepage Party Invite & Parties Page */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-chocolate">Party Invitation &amp; Parties Page</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Homepage Party Card Heading</label>
            <input
              type="text"
              value={content.partyInviteHeading}
              onChange={(e) => updateField("partyInviteHeading", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Homepage Party Card Note</label>
            <input
              type="text"
              value={content.partyInviteNote}
              onChange={(e) => updateField("partyInviteNote", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Homepage Party Button Label</label>
            <input
              type="text"
              value={content.partyInviteCta}
              onChange={(e) => updateField("partyInviteCta", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Parties Page Heading</label>
            <input
              type="text"
              value={content.partiesHeading}
              onChange={(e) => updateField("partiesHeading", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Parties Page Note</label>
            <input
              type="text"
              value={content.partiesNote}
              onChange={(e) => updateField("partiesNote", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Parties Ideas Heading</label>
            <input
              type="text"
              value={content.partiesIdeasHeading}
              onChange={(e) => updateField("partiesIdeasHeading", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Parties Enquiry Button Label</label>
            <input
              type="text"
              value={content.partiesCtaLabel}
              onChange={(e) => updateField("partiesCtaLabel", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Parties Enquiry Info (after contact name)</label>
            <input
              type="text"
              value={content.partiesEnquiryNote}
              onChange={(e) => updateField("partiesEnquiryNote", e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>
          <div className="md:col-span-2">
            <ImageUploader
              label="Parties Page Platter Image (optional override)"
              value={content.partiesImageUrl || null}
              onChange={(nextUrl) => updateField("partiesImageUrl", nextUrl ?? "")}
            />
          </div>
        </div>
      </section>

      <div className="sticky bottom-4 z-20 flex justify-end rounded-2xl border border-chocolate/15 bg-cream/95 px-5 py-3.5 shadow-lg backdrop-blur-sm">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-full bg-berry px-7 py-2.5 text-sm font-bold text-cream shadow-sm transition hover:bg-berry-deep disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Site Content"}
        </button>
      </div>
    </form>
  );
}
