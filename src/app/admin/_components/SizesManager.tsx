"use client";

import { useState, type FormEvent } from "react";
import type { SizeOption } from "@/lib/store-types";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./ToastContext";

export function SizesManager({ initialSizes }: { initialSizes: SizeOption[] }) {
  const [sizes, setSizes] = useState<SizeOption[]>(initialSizes);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [servings, setServings] = useState("");
  const [sortOrder, setSortOrder] = useState(sizes.length + 1);
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SizeOption | null>(null);
  const { notify } = useToast();

  const resetForm = () => {
    setEditingId(null);
    setLabel("");
    setServings("");
    setSortOrder(sizes.length + 1);
    setIsActive(true);
  };

  const startEdit = (s: SizeOption) => {
    setEditingId(s.id);
    setLabel(s.label);
    setServings(s.servings);
    setSortOrder(s.sortOrder);
    setIsActive(s.isActive);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    setBusy(true);
    try {
      const payload = {
        ...(editingId && { id: editingId }),
        label: label.trim(),
        servings: servings.trim(),
        sortOrder: Number(sortOrder) || 1,
        isActive,
      };
      const res = await fetch("/api/admin/sizes", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { size?: SizeOption; error?: string };
      if (!res.ok || !json.size) {
        notify(json.error || "Unable to save size.", "error");
        return;
      }
      if (editingId) {
        setSizes((prev) => prev.map((s) => (s.id === editingId ? json.size! : s)));
        notify(`Updated "${json.size.label}".`);
      } else {
        setSizes((prev) => [...prev, json.size!]);
        notify(`Added "${json.size.label}".`);
      }
      resetForm();
    } catch {
      notify("Unable to save size.", "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (s: SizeOption) => {
    const res = await fetch("/api/admin/sizes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...s, isActive: !s.isActive }),
    });
    const json = (await res.json()) as { size?: SizeOption; error?: string };
    if (!res.ok || !json.size) {
      notify(json.error || "Unable to update size.", "error");
      return;
    }
    setSizes((prev) => prev.map((item) => (item.id === s.id ? json.size! : item)));
    notify(`${s.label} ${json.size.isActive ? "enabled" : "disabled"}.`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/sizes?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("Unable to delete size.", "error");
        return;
      }
      setSizes((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      notify(`Deleted "${deleteTarget.label}".`);
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="space-y-3 xl:col-span-7">
        {sizes.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-chocolate/12 bg-cream p-4 shadow-sm"
          >
            <div>
              <h2 className="text-base font-extrabold text-chocolate">{s.label}</h2>
              <p className="text-xs font-medium text-chocolate/70">
                {s.servings || "No serving note"} · ID: <code className="font-mono">{s.id}</code> · Order #{s.sortOrder}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void toggleActive(s)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  s.isActive ? "bg-[#236b38]/15 text-[#236b38]" : "bg-chocolate/10 text-chocolate/60"
                }`}
              >
                {s.isActive ? "Active" : "Disabled"}
              </button>
              <button
                type="button"
                onClick={() => startEdit(s)}
                className="rounded-full bg-chocolate px-3.5 py-1.5 text-xs font-bold text-cream hover:bg-berry"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(s)}
                className="rounded-full border border-berry/30 px-3 py-1.5 text-xs font-bold text-berry hover:bg-berry hover:text-cream"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="h-fit space-y-4 rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm xl:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-chocolate">
            {editingId ? "Edit Size" : "Add Size"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-bold text-berry hover:underline">
              Cancel edit
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-chocolate/75 uppercase">Size Name *</label>
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Family Pack"
            className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-chocolate/75 uppercase">Servings Note</label>
          <input
            type="text"
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            placeholder="e.g. 4-5 servings"
            className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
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
          {busy ? "Saving…" : editingId ? "Save Size" : "Create Size"}
        </button>
      </form>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Size?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.label}"? It will also be removed from any products currently configured with this size.`
            : ""
        }
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
