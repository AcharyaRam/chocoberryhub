"use client";

import { useState, type FormEvent } from "react";
import { resolveImageUrl } from "@/lib/static-images";
import type { StoreExtra, StoreProduct } from "@/lib/store-types";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImageUploader } from "./ImageUploader";
import { useToast } from "./ToastContext";

export function ExtrasManager({
  initialExtras,
  products,
}: {
  initialExtras: StoreExtra[];
  products: StoreProduct[];
}) {
  const [extras, setExtras] = useState<StoreExtra[]>(initialExtras);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [defaultPrice, setDefaultPrice] = useState(10);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState(extras.length + 1);
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StoreExtra | null>(null);
  const { notify } = useToast();

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDefaultPrice(10);
    setImageUrl(null);
    setSortOrder(extras.length + 1);
    setIsActive(true);
  };

  const startEdit = (ex: StoreExtra) => {
    setEditingId(ex.id);
    setName(ex.name);
    setDefaultPrice(ex.defaultPrice);
    setImageUrl(ex.imageUrl);
    setSortOrder(ex.sortOrder);
    setIsActive(ex.isActive);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const payload = {
        ...(editingId && { id: editingId }),
        name: name.trim(),
        defaultPrice: Number(defaultPrice) || 0,
        imageUrl,
        sortOrder: Number(sortOrder) || 1,
        isActive,
      };
      const res = await fetch("/api/admin/extras", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { extra?: StoreExtra; error?: string };
      if (!res.ok || !json.extra) {
        notify(json.error || "Unable to save extra.", "error");
        return;
      }
      if (editingId) {
        setExtras((prev) => prev.map((item) => (item.id === editingId ? json.extra! : item)));
        notify(`Updated "${json.extra.name}".`);
      } else {
        setExtras((prev) => [...prev, json.extra!]);
        notify(`Added "${json.extra.name}".`);
      }
      resetForm();
    } catch {
      notify("Unable to save extra.", "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (ex: StoreExtra) => {
    const res = await fetch("/api/admin/extras", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...ex, isActive: !ex.isActive }),
    });
    const json = (await res.json()) as { extra?: StoreExtra; error?: string };
    if (!res.ok || !json.extra) {
      notify(json.error || "Unable to update extra.", "error");
      return;
    }
    setExtras((prev) => prev.map((item) => (item.id === ex.id ? json.extra! : item)));
    notify(`${ex.name} ${json.extra.isActive ? "enabled" : "disabled"}.`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/extras?id=${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        notify("Unable to delete extra.", "error");
        return;
      }
      setExtras((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      notify(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="space-y-3 xl:col-span-7">
        {extras.map((ex) => {
          const img = ex.imageUrl ? resolveImageUrl(ex.imageUrl) : null;
          const usedOn = products.filter((p) => p.extras.some((pe) => pe.extraId === ex.id));
          return (
            <div
              key={ex.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-chocolate/12 bg-cream p-4 shadow-sm"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-chocolate/10 bg-[#fffaf2]">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element -- extra icon preview
                    <img src={img.src} alt="" className="size-full object-contain p-1" />
                  ) : (
                    <span className="text-xs font-bold text-chocolate/40">✦</span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-extrabold text-chocolate">{ex.name}</h2>
                    <span className="rounded-full bg-wafer/80 px-2.5 py-0.5 text-xs font-extrabold text-chocolate">
                      Default ₹{ex.defaultPrice}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-chocolate/70">
                    {usedOn.length > 0
                      ? `Assigned to: ${usedOn.map((p) => `${p.name} (₹${p.extras.find((pe) => pe.extraId === ex.id)?.price ?? ex.defaultPrice})`).join(", ")}`
                      : "Not assigned to any dessert yet (assign from Product Editor)"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleActive(ex)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    ex.isActive ? "bg-[#236b38]/15 text-[#236b38]" : "bg-chocolate/10 text-chocolate/60"
                  }`}
                >
                  {ex.isActive ? "Active" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(ex)}
                  className="rounded-full bg-chocolate px-3.5 py-1.5 text-xs font-bold text-cream hover:bg-berry"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ex)}
                  className="rounded-full border border-berry/30 px-3 py-1.5 text-xs font-bold text-berry hover:bg-berry hover:text-cream"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="h-fit space-y-4 rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm xl:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-chocolate">
            {editingId ? "Edit Extra" : "Add Extra / Add-on"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-bold text-berry hover:underline">
              Cancel edit
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-chocolate/75 uppercase">Extra Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Roasted Almonds"
            className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Default Price (₹)</label>
            <input
              type="number"
              min={0}
              required
              value={defaultPrice}
              onChange={(e) => setDefaultPrice(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Display Order</label>
            <input
              type="number"
              min={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
        </div>

        <ImageUploader label="Extra Icon / Image (optional)" value={imageUrl} onChange={setImageUrl} />

        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-4 accent-berry"
          />
          Active on storefront
        </label>

        <button
          type="submit"
          disabled={busy}
          className="w-full cursor-pointer rounded-full bg-berry px-5 py-2.5 text-sm font-bold text-cream shadow-sm transition hover:bg-berry-deep disabled:opacity-50"
        >
          {busy ? "Saving…" : editingId ? "Save Extra" : "Create Extra"}
        </button>
      </form>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Extra?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? It will be removed from all desserts it is currently assigned to.`
            : ""
        }
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
