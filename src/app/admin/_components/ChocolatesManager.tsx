"use client";

import { useState, type FormEvent } from "react";
import { Coat } from "@/components/ui/Coat";
import type { ChocolateOption, GroundTheme } from "@/lib/store-types";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./ToastContext";

const GROUNDS: { value: GroundTheme; label: string }[] = [
  { value: "pink", label: "Strawberry Milk (Pink)" },
  { value: "cream", label: "Warm Cream" },
  { value: "chocolate", label: "Rich Chocolate" },
  { value: "wafer", label: "Golden Wafer" },
  { value: "berry", label: "Berry Red" },
];

export function ChocolatesManager({ initialChocolates }: { initialChocolates: ChocolateOption[] }) {
  const [chocolates, setChocolates] = useState<ChocolateOption[]>(initialChocolates);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [descriptionPhrase, setDescriptionPhrase] = useState("");
  const [colorPrimary, setColorPrimary] = useState("#8a4420");
  const [colorSecondary, setColorSecondary] = useState("");
  const [colorTertiary, setColorTertiary] = useState("");
  const [ground, setGround] = useState<GroundTheme>("pink");
  const [sortOrder, setSortOrder] = useState(chocolates.length + 1);
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ChocolateOption | null>(null);
  const { notify } = useToast();

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setShortName("");
    setDescriptionPhrase("");
    setColorPrimary("#8a4420");
    setColorSecondary("");
    setColorTertiary("");
    setGround("pink");
    setSortOrder(chocolates.length + 1);
    setIsActive(true);
  };

  const startEdit = (c: ChocolateOption) => {
    setEditingId(c.id);
    setName(c.name);
    setShortName(c.shortName);
    setDescriptionPhrase(c.descriptionPhrase);
    setColorPrimary(c.colorPrimary);
    setColorSecondary(c.colorSecondary ?? "");
    setColorTertiary(c.colorTertiary ?? "");
    setGround(c.ground);
    setSortOrder(c.sortOrder);
    setIsActive(c.isActive);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const payload = {
        ...(editingId && { id: editingId }),
        name: name.trim(),
        shortName: shortName.trim() || name.replace(/\s*Chocolate$/i, "").trim(),
        descriptionPhrase: descriptionPhrase.trim() || name.trim().toLowerCase(),
        colorPrimary,
        colorSecondary: colorSecondary.trim() || null,
        colorTertiary: colorTertiary.trim() || null,
        ground,
        sortOrder: Number(sortOrder) || 1,
        isActive,
      };
      const res = await fetch("/api/admin/chocolates", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { chocolate?: ChocolateOption; error?: string };
      if (!res.ok || !json.chocolate) {
        notify(json.error || "Unable to save chocolate option.", "error");
        return;
      }
      if (editingId) {
        setChocolates((prev) => prev.map((c) => (c.id === editingId ? json.chocolate! : c)));
        notify(`Updated "${json.chocolate.name}".`);
      } else {
        setChocolates((prev) => [...prev, json.chocolate!]);
        notify(`Added "${json.chocolate.name}".`);
      }
      resetForm();
    } catch {
      notify("Network error while saving chocolate.", "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (c: ChocolateOption) => {
    try {
      const res = await fetch("/api/admin/chocolates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...c, isActive: !c.isActive }),
      });
      const json = (await res.json()) as { chocolate?: ChocolateOption; error?: string };
      if (!res.ok || !json.chocolate) {
        notify(json.error || "Unable to update flavor.", "error");
        return;
      }
      setChocolates((prev) => prev.map((item) => (item.id === c.id ? json.chocolate! : item)));
      notify(`${c.name} ${json.chocolate.isActive ? "enabled" : "disabled"}.`);
    } catch {
      notify("Update failed.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/chocolates?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        notify(json.error || "Delete failed.", "error");
        return;
      }
      setChocolates((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      notify(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* List */}
      <div className="space-y-3 xl:col-span-7">
        {chocolates.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-chocolate/12 bg-cream p-4 shadow-sm"
          >
            <div className="flex items-center gap-3.5">
              <div className="size-11 shrink-0 rounded-full border border-chocolate/20 p-0.5">
                <Coat of={c.id} option={c} className="size-full" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-chocolate">{c.name}</h2>
                  <span className="rounded-full bg-wafer/70 px-2.5 py-0.5 text-[11px] font-bold text-chocolate">
                    {c.shortName}
                  </span>
                </div>
                <p className="text-xs text-chocolate/70">
                  Phrase: &ldquo;{c.descriptionPhrase}&rdquo; · Theme: {c.ground} · Order #{c.sortOrder}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void toggleActive(c)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  c.isActive ? "bg-[#236b38]/15 text-[#236b38]" : "bg-chocolate/10 text-chocolate/60"
                }`}
              >
                {c.isActive ? "Active" : "Disabled"}
              </button>
              <button
                type="button"
                onClick={() => startEdit(c)}
                className="rounded-full bg-chocolate px-3.5 py-1.5 text-xs font-bold text-cream hover:bg-berry"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(c)}
                className="rounded-full border border-berry/30 px-3 py-1.5 text-xs font-bold text-berry hover:bg-berry hover:text-cream"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="h-fit space-y-4 rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm xl:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-chocolate">
            {editingId ? "Edit Chocolate Option" : "Add Chocolate Option"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-bold text-berry hover:underline">
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Flavor Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Belgian Hazelnut Chocolate"
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Short Label</label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="e.g. Hazelnut"
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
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

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Description Phrase</label>
            <input
              type="text"
              value={descriptionPhrase}
              onChange={(e) => setDescriptionPhrase(e.target.value)}
              placeholder="e.g. rich hazelnut chocolate"
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Page Background Theme</label>
            <select
              value={ground}
              onChange={(e) => setGround(e.target.value as GroundTheme)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            >
              {GROUNDS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs font-bold text-chocolate/75 uppercase">Swatch Colors</p>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <span>Primary</span>
                <input
                  type="color"
                  value={colorPrimary}
                  onChange={(e) => setColorPrimary(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border border-chocolate/20"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(colorSecondary)}
                  onChange={(e) => setColorSecondary(e.target.checked ? "#37120a" : "")}
                  className="accent-berry"
                />
                <span>2nd</span>
                {colorSecondary && (
                  <input
                    type="color"
                    value={colorSecondary}
                    onChange={(e) => setColorSecondary(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-chocolate/20"
                  />
                )}
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(colorTertiary)}
                  onChange={(e) => setColorTertiary(e.target.checked ? "#f7e6c6" : "")}
                  className="accent-berry"
                />
                <span>3rd</span>
                {colorTertiary && (
                  <input
                    type="color"
                    value={colorTertiary}
                    onChange={(e) => setColorTertiary(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-chocolate/20"
                  />
                )}
              </label>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold sm:col-span-2">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-berry"
            />
            Active on storefront
          </label>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full cursor-pointer rounded-full bg-berry px-5 py-2.5 text-sm font-bold text-cream shadow-sm transition hover:bg-berry-deep disabled:opacity-50"
        >
          {busy ? "Saving…" : editingId ? "Save Chocolate Option" : "Create Chocolate Option"}
        </button>
      </form>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Chocolate Option?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Products using this option will lose their link to this global flavor.`
            : ""
        }
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
