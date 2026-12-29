"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { resolveProductCardImage } from "@/lib/static-images";
import { startingPriceOfProduct, type StoreProduct } from "@/lib/store-types";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./ToastContext";

export function ProductsManager({ initialProducts }: { initialProducts: StoreProduct[] }) {
  const [products, setProducts] = useState<StoreProduct[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "unavailable" | "featured">("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StoreProduct | null>(null);
  const { notify } = useToast();

  const kinds = useMemo(
    () => ["all", ...Array.from(new Set(products.map((p) => p.kind)))],
    [products],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q)) return false;
      if (kindFilter !== "all" && p.kind !== kindFilter) return false;
      if (statusFilter === "available" && !p.isAvailable) return false;
      if (statusFilter === "unavailable" && p.isAvailable) return false;
      if (statusFilter === "featured" && !p.isFeatured) return false;
      return true;
    });
  }, [products, search, kindFilter, statusFilter]);

  const toggleFlag = async (product: StoreProduct, field: "isAvailable" | "isFeatured") => {
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quickToggle: true, [field]: !product[field] }),
      });
      const data = (await res.json()) as { product?: StoreProduct; error?: string };
      if (!res.ok || !data.product) {
        notify(data.error || "Update failed.", "error");
        return;
      }
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product! : p)));
      notify(`${product.name} updated.`);
    } catch {
      notify("Unable to update product.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= products.length) return;
    const next = [...products];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const reindexed = next.map((p, i) => ({ ...p, sortOrder: i + 1 }));
    setProducts(reindexed);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reindexed.map((p) => p.id) }),
      });
      if (!res.ok) {
        notify("Could not save display order.", "error");
        return;
      }
      notify("Display order updated.");
    } catch {
      notify("Could not save display order.", "error");
    }
  };

  const duplicate = async (product: StoreProduct) => {
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: "POST" });
      const data = (await res.json()) as { product?: StoreProduct; error?: string };
      if (!res.ok || !data.product) {
        notify(data.error || "Could not duplicate dessert.", "error");
        return;
      }
      setProducts((prev) => [...prev, data.product!]);
      notify(`Duplicated as "${data.product.name}".`);
    } catch {
      notify("Could not duplicate dessert.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        notify(data.error || "Delete failed.", "error");
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      notify(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch {
      notify("Delete failed.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-chocolate/12 bg-cream p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search desserts by name or slug…"
            className="w-full rounded-full border border-chocolate/20 bg-[#fffaf2] px-4 py-2 text-sm font-medium text-chocolate outline-none focus:border-berry sm:max-w-xs"
          />
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-full border border-chocolate/20 bg-[#fffaf2] px-4 py-2 text-sm font-semibold text-chocolate outline-none focus:border-berry"
          >
            {kinds.map((k) => (
              <option key={k} value={k}>
                {k === "all" ? "All categories" : k.charAt(0).toUpperCase() + k.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            aria-label="Filter by status"
            className="rounded-full border border-chocolate/20 bg-[#fffaf2] px-4 py-2 text-sm font-semibold text-chocolate outline-none focus:border-berry"
          >
            <option value="all">All statuses</option>
            <option value="available">Available only</option>
            <option value="unavailable">Unavailable only</option>
            <option value="featured">Featured on homepage</option>
          </select>
        </div>

        <p className="text-xs font-bold text-chocolate/65">
          Showing {filtered.length} of {products.length} desserts
        </p>
      </div>

      {/* Product cards / list */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-chocolate/12 bg-cream p-10 text-center">
          <p className="text-base font-bold text-chocolate">No desserts match your filter.</p>
          <p className="mt-1 text-sm text-chocolate/70">Try clearing the search or add a new dessert.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((product) => {
            const img = resolveProductCardImage(product);
            const { from, varies } = startingPriceOfProduct(product);
            const enabledCount = product.variants.filter((v) => v.isEnabled).length;
            const globalIndex = products.findIndex((p) => p.id === product.id);
            const canReorder = !search && kindFilter === "all" && statusFilter === "all";

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-chocolate/12 bg-cream p-4 shadow-sm transition hover:border-chocolate/25 md:flex-row md:items-center"
              >
                <div className="flex items-start gap-4">
                  {canReorder && (
                    <div className="flex flex-col gap-1 pt-1">
                      <button
                        type="button"
                        disabled={globalIndex === 0}
                        aria-label={`Move ${product.name} up`}
                        onClick={() => void moveOrder(globalIndex, -1)}
                        className="rounded-lg border border-chocolate/15 bg-[#fffaf2] px-2 py-0.5 text-xs font-bold text-chocolate disabled:opacity-30"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={globalIndex === products.length - 1}
                        aria-label={`Move ${product.name} down`}
                        onClick={() => void moveOrder(globalIndex, 1)}
                        className="rounded-lg border border-chocolate/15 bg-[#fffaf2] px-2 py-0.5 text-xs font-bold text-chocolate disabled:opacity-30"
                      >
                        ▼
                      </button>
                    </div>
                  )}

                  <div className="flex size-18 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffaf2]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- product thumbnail */}
                    <img src={img.src} alt={product.name} className="size-full object-contain p-1.5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-extrabold text-chocolate">{product.name}</h2>
                      <span className="rounded-full bg-wafer/70 px-2.5 py-0.5 text-[11px] font-bold capitalize text-chocolate">
                        {product.kind}
                      </span>
                      <span className="text-xs font-semibold text-chocolate/60">#{product.sortOrder}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-chocolate/75">{product.about}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-chocolate/75">
                      <span className="font-extrabold text-berry">
                        {varies ? `From ₹${from}` : `₹${from}`}
                      </span>
                      <span>
                        {enabledCount}/{product.variants.length} variants active
                      </span>
                      <span>
                        {product.sizes.length > 0
                          ? `Sizes: ${product.sizes.map((s) => s.label).join(", ")}`
                          : "Single size"}
                      </span>
                      <span>
                        {product.extras.length > 0
                          ? `Extras: ${product.extras.map((e) => e.name).join(", ")}`
                          : "No extras"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => void toggleFlag(product, "isAvailable")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      product.isAvailable
                        ? "bg-[#236b38]/15 text-[#236b38]"
                        : "bg-chocolate/10 text-chocolate/60"
                    }`}
                  >
                    {product.isAvailable ? "Available" : "Unavailable"}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => void toggleFlag(product, "isFeatured")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      product.isFeatured
                        ? "bg-pink text-berry"
                        : "bg-chocolate/10 text-chocolate/60"
                    }`}
                  >
                    {product.isFeatured ? "Featured" : "Not featured"}
                  </button>

                  <Link
                    href={`/admin/products/${product.id}`}
                    className="rounded-full bg-chocolate px-4 py-1.5 text-xs font-bold text-cream transition hover:bg-berry"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => void duplicate(product)}
                    className="rounded-full border border-chocolate/20 bg-[#fffaf2] px-3.5 py-1.5 text-xs font-bold text-chocolate transition hover:bg-wafer/60"
                  >
                    Duplicate
                  </button>

                  <a
                    href={`/desserts/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-chocolate/20 bg-[#fffaf2] px-3.5 py-1.5 text-xs font-bold text-chocolate transition hover:bg-wafer/60"
                  >
                    View ↗
                  </a>

                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => setDeleteTarget(product)}
                    className="rounded-full border border-berry/30 px-3.5 py-1.5 text-xs font-bold text-berry transition hover:bg-berry hover:text-cream"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Dessert?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" and all its variants and pricing? This cannot be undone.`
            : ""
        }
        busy={busyId !== null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
