"use client";

import Link from "next/link";
import { useState } from "react";
import { resolveProductCardImage } from "@/lib/static-images";
import { startingPriceOfProduct, type StoreData, type StoreProduct } from "@/lib/store-types";
import { useToast } from "./ToastContext";

export function DashboardOverview({ initialData }: { initialData: StoreData }) {
  const [data, setData] = useState<StoreData>(initialData);
  const [busyId, setBusyId] = useState<number | null>(null);
  const { notify } = useToast();

  const availableProducts = data.products.filter((p) => p.isAvailable);
  const featuredProducts = data.products.filter((p) => p.isAvailable && p.isFeatured);
  const totalVariants = data.products.reduce((sum, p) => sum + p.variants.length, 0);
  const enabledVariants = data.products.reduce(
    (sum, p) => sum + p.variants.filter((v) => v.isEnabled).length,
    0,
  );
  const activeChocolates = data.chocolates.filter((c) => c.isActive);
  const activeExtras = data.extras.filter((e) => e.isActive);

  const byKind = data.products.reduce<Record<string, number>>((acc, p) => {
    acc[p.kind] = (acc[p.kind] ?? 0) + 1;
    return acc;
  }, {});

  const toggleFlag = async (product: StoreProduct, field: "isAvailable" | "isFeatured") => {
    setBusyId(product.id);
    try {
      const nextValue = !product[field];
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quickToggle: true, [field]: nextValue }),
      });
      const json = (await res.json()) as { product?: StoreProduct; error?: string };
      if (!res.ok || !json.product) {
        notify(json.error || "Update failed.", "error");
        return;
      }
      setData((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === product.id ? json.product! : p)),
      }));
      notify(`${product.name} updated.`);
    } catch {
      notify("Unable to update product.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const statusBadge =
    data.settings.availabilityMode === "open"
      ? { label: "Forced Open", tone: "bg-[#236b38]/12 text-[#236b38]" }
      : data.settings.availabilityMode === "closed"
        ? { label: "Temporarily Closed", tone: "bg-berry/12 text-berry" }
        : { label: "Auto Schedule", tone: "bg-wafer text-chocolate" };

  return (
    <div className="space-y-8">
      {/* KPI Stats Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-chocolate/12 bg-cream p-5 shadow-sm">
          <p className="text-xs font-bold tracking-wider text-chocolate/65 uppercase">Desserts</p>
          <p className="mt-2 text-3xl font-extrabold text-berry">{data.products.length}</p>
          <p className="mt-1 text-xs font-medium text-chocolate/75">
            {availableProducts.length} available · {featuredProducts.length} featured on homepage
          </p>
        </div>

        <div className="rounded-3xl border border-chocolate/12 bg-cream p-5 shadow-sm">
          <p className="text-xs font-bold tracking-wider text-chocolate/65 uppercase">Chocolate Variants</p>
          <p className="mt-2 text-3xl font-extrabold text-chocolate">{enabledVariants}</p>
          <p className="mt-1 text-xs font-medium text-chocolate/75">
            {totalVariants} total configured across {activeChocolates.length} active flavors
          </p>
        </div>

        <div className="rounded-3xl border border-chocolate/12 bg-cream p-5 shadow-sm">
          <p className="text-xs font-bold tracking-wider text-chocolate/65 uppercase">Sizes &amp; Extras</p>
          <p className="mt-2 text-3xl font-extrabold text-chocolate">
            {data.sizes.filter((s) => s.isActive).length} / {activeExtras.length}
          </p>
          <p className="mt-1 text-xs font-medium text-chocolate/75">
            Active sizes · active add-on extras
          </p>
        </div>

        <div className="rounded-3xl border border-chocolate/12 bg-cream p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-wider text-chocolate/65 uppercase">Store Status</p>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge.tone}`}>
              {statusBadge.label}
            </span>
          </div>
          <p className="mt-2 text-lg font-extrabold text-chocolate">{data.settings.hoursLabel}</p>
          <p className="mt-1 truncate text-xs font-medium text-chocolate/75">
            WhatsApp: {data.settings.ordersContactName} ({data.settings.whatsappPhone})
          </p>
        </div>
      </section>

      {/* Quick Actions & Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-chocolate">Quick Actions</h2>
              <p className="text-xs font-medium text-chocolate/70">Jump directly to common store updates</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/admin/products/new"
              className="flex items-center justify-between rounded-2xl bg-berry px-4 py-3.5 text-sm font-bold text-cream transition hover:bg-berry-deep"
            >
              <span>+ Add New Dessert</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/admin/chocolates"
              className="flex items-center justify-between rounded-2xl border border-chocolate/15 bg-[#fffaf2] px-4 py-3.5 text-sm font-bold text-chocolate transition hover:bg-wafer/50"
            >
              <span>Manage Chocolate Flavors</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/admin/content"
              className="flex items-center justify-between rounded-2xl border border-chocolate/15 bg-[#fffaf2] px-4 py-3.5 text-sm font-bold text-chocolate transition hover:bg-wafer/50"
            >
              <span>Edit Homepage &amp; Parties Content</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/admin/settings"
              className="flex items-center justify-between rounded-2xl border border-chocolate/15 bg-[#fffaf2] px-4 py-3.5 text-sm font-bold text-chocolate transition hover:bg-wafer/50"
            >
              <span>Update Hours, WhatsApp &amp; Address</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-chocolate">Menu Breakdown</h2>
          <p className="text-xs font-medium text-chocolate/70">Products by category</p>
          <ul className="mt-4 space-y-2.5">
            {Object.entries(byKind).map(([kind, count]) => (
              <li
                key={kind}
                className="flex items-center justify-between rounded-xl border border-chocolate/10 bg-[#fffaf2] px-3.5 py-2 text-sm font-semibold"
              >
                <span className="capitalize">{kind}</span>
                <span className="rounded-full bg-pink px-2.5 py-0.5 text-xs font-extrabold text-berry">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Quick Menu Table */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-chocolate">Desserts Quick Controls</h2>
            <p className="text-xs font-medium text-chocolate/70">
              Toggle availability or homepage featuring, or click Edit to adjust variants, sizes &amp; pricing.
            </p>
          </div>
          <Link
            href="/admin/products"
            className="rounded-full border border-chocolate/20 px-4 py-2 text-xs font-bold text-chocolate transition hover:bg-wafer/50"
          >
            Full Products Manager →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-chocolate/15 text-xs font-bold tracking-wider text-chocolate/65 uppercase">
                <th className="py-3 pr-4">Dessert</th>
                <th className="px-3 py-3">Starting Price</th>
                <th className="px-3 py-3">Variants</th>
                <th className="px-3 py-3">Available</th>
                <th className="px-3 py-3">Featured</th>
                <th className="py-3 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-chocolate/10">
              {data.products.map((product) => {
                const img = resolveProductCardImage(product);
                const { from, varies } = startingPriceOfProduct(product);
                const enabled = product.variants.filter((v) => v.isEnabled).length;
                return (
                  <tr key={product.id} className="hover:bg-[#fffaf2]">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-chocolate/10 bg-[#fffaf2]">
                          {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                          <img src={img.src} alt="" className="size-full object-contain p-1" />
                        </div>
                        <div>
                          <p className="font-bold text-chocolate">{product.name}</p>
                          <p className="text-xs text-chocolate/60 capitalize">
                            {product.kind} · /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-bold">
                      {varies ? `From ₹${from}` : `₹${from}`}
                    </td>
                    <td className="px-3 py-3 text-xs font-semibold text-chocolate/75">
                      {enabled} active
                      {product.sizes.length > 0 && ` · ${product.sizes.length} sizes`}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => void toggleFlag(product, "isAvailable")}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          product.isAvailable
                            ? "bg-[#236b38]/15 text-[#236b38]"
                            : "bg-chocolate/10 text-chocolate/60"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => void toggleFlag(product, "isFeatured")}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          product.isFeatured
                            ? "bg-pink text-berry"
                            : "bg-chocolate/10 text-chocolate/60"
                        }`}
                      >
                        {product.isFeatured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="inline-block rounded-full bg-chocolate px-3.5 py-1.5 text-xs font-bold text-cream transition hover:bg-berry"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
