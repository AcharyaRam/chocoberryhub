"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type {
  ChocolateOption,
  SizeOption,
  StoreExtra,
  StoreProduct,
} from "@/lib/store-types";
import { ImageUploader } from "./ImageUploader";
import { useToast } from "./ToastContext";

type EditableVariant = {
  key: string;
  chocolateId: string | null;
  optionKey: string;
  customLabel: string;
  description: string;
  imageUrl: string | null;
  basePrice: number;
  sizePrices: Record<string, number>;
  isEnabled: boolean;
  isCustomOption: boolean;
  colorPrimary: string;
  colorSecondary: string;
};

type EditableExtra = {
  extraId: number;
  name: string;
  price: number;
  enabled: boolean;
};

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductForm({
  product,
  chocolates,
  sizes,
  extras,
}: {
  product?: StoreProduct;
  chocolates: ChocolateOption[];
  sizes: SizeOption[];
  extras: StoreExtra[];
}) {
  const router = useRouter();
  const { notify } = useToast();
  const isNew = !product;

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [kind, setKind] = useState(product?.kind ?? "strawberry");
  const [about, setAbout] = useState(
    product?.about ?? "Fresh strawberries covered in {chocolate}.",
  );
  const [imageUrl, setImageUrl] = useState<string | null>(product?.imageUrl ?? null);
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? true);
  const [sortOrder, setSortOrder] = useState<number>(product?.sortOrder ?? 1);

  const [selectedSizes, setSelectedSizes] = useState<
    Record<string, { enabled: boolean; labelOverride: string; servingsOverride: string }>
  >(() => {
    const map: Record<string, { enabled: boolean; labelOverride: string; servingsOverride: string }> = {};
    for (const s of sizes) {
      const existing = product?.sizes.find((ps) => ps.id === s.id);
      map[s.id] = {
        enabled: Boolean(existing),
        labelOverride: existing?.label ?? s.label,
        servingsOverride: existing?.servings ?? s.servings,
      };
    }
    return map;
  });

  const [variants, setVariants] = useState<EditableVariant[]>(() => {
    if (product && product.variants.length > 0) {
      return product.variants.map((v, i) => ({
        key: `${v.optionKey}-${i}`,
        chocolateId: v.chocolateId,
        optionKey: v.optionKey,
        customLabel: v.customLabel ?? "",
        description: v.description ?? "",
        imageUrl: v.imageUrl,
        basePrice: v.basePrice,
        sizePrices: { ...v.sizePrices },
        isEnabled: v.isEnabled,
        isCustomOption: v.isCustomOption,
        colorPrimary: v.colorPrimary ?? "#8a4420",
        colorSecondary: v.colorSecondary ?? "",
      }));
    }
    const milk = chocolates.find((c) => c.id === "milk") ?? chocolates[0];
    return milk
      ? [
          {
            key: `${milk.id}-0`,
            chocolateId: milk.id,
            optionKey: milk.id,
            customLabel: "",
            description: "",
            imageUrl: null,
            basePrice: 150,
            sizePrices: Object.fromEntries(sizes.map((s, idx) => [s.id, 150 + idx * 80])),
            isEnabled: true,
            isCustomOption: false,
            colorPrimary: milk.colorPrimary,
            colorSecondary: milk.colorSecondary ?? "",
          },
        ]
      : [];
  });

  const [assignedExtras, setAssignedExtras] = useState<EditableExtra[]>(() =>
    extras.map((extra) => {
      const existing = product?.extras.find((pe) => pe.extraId === extra.id);
      return {
        extraId: extra.id,
        name: extra.name,
        price: existing ? existing.price : extra.defaultPrice,
        enabled: Boolean(existing),
      };
    }),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const activeSizeList = sizes.filter((s) => selectedSizes[s.id]?.enabled);

  const toggleSize = (sizeId: string) => {
    setSelectedSizes((prev) => {
      const current = prev[sizeId];
      const nextEnabled = !current?.enabled;
      return {
        ...prev,
        [sizeId]: { ...current, enabled: nextEnabled },
      };
    });
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        sizePrices: {
          ...v.sizePrices,
          [sizeId]: v.sizePrices[sizeId] ?? v.basePrice,
        },
      })),
    );
  };

  const addGlobalChocolate = (choc: ChocolateOption) => {
    if (variants.some((v) => !v.isCustomOption && (v.chocolateId === choc.id || v.optionKey === choc.id))) {
      return;
    }
    setVariants((prev) => [
      ...prev,
      {
        key: `${choc.id}-${Date.now()}`,
        chocolateId: choc.id,
        optionKey: choc.id,
        customLabel: "",
        description: "",
        imageUrl: null,
        basePrice: prev.at(-1)?.basePrice ?? 150,
        sizePrices: Object.fromEntries(
          sizes.map((s, idx) => [s.id, prev.at(-1)?.sizePrices[s.id] ?? 150 + idx * 80]),
        ),
        isEnabled: true,
        isCustomOption: false,
        colorPrimary: choc.colorPrimary,
        colorSecondary: choc.colorSecondary ?? "",
      },
    ]);
  };

  const addCustomOption = () => {
    const idx = variants.filter((v) => v.isCustomOption).length + 1;
    const key = `custom-${idx}-${Date.now().toString(36).slice(-4)}`;
    setVariants((prev) => [
      ...prev,
      {
        key,
        chocolateId: null,
        optionKey: key,
        customLabel: `Special Option ${idx}`,
        description: "",
        imageUrl: null,
        basePrice: prev.at(-1)?.basePrice ?? 150,
        sizePrices: Object.fromEntries(
          sizes.map((s, i) => [s.id, prev.at(-1)?.sizePrices[s.id] ?? 150 + i * 80]),
        ),
        isEnabled: true,
        isCustomOption: true,
        colorPrimary: "#8a4420",
        colorSecondary: "",
      },
    ]);
  };

  const updateVariant = (key: string, patch: Partial<EditableVariant>) => {
    setVariants((prev) => prev.map((v) => (v.key === key ? { ...v, ...patch } : v)));
  };

  const removeVariant = (key: string) => {
    setVariants((prev) => prev.filter((v) => v.key !== key));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Please enter a product name.");
    if (!about.trim()) return setError("Please enter a product description.");
    if (variants.length === 0) return setError("Add at least one chocolate or custom option.");

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || toSlug(name),
        kind: kind.trim() || "strawberry",
        about: about.trim(),
        imageUrl,
        isAvailable,
        isFeatured,
        sortOrder: Number(sortOrder) || 1,
        sizes: activeSizeList.map((s) => ({
          sizeId: s.id,
          labelOverride: selectedSizes[s.id].labelOverride.trim() || s.label,
          servingsOverride: selectedSizes[s.id].servingsOverride.trim() || s.servings,
        })),
        variants: variants.map((v) => {
          const base =
            activeSizeList.length > 0
              ? Number(v.sizePrices[activeSizeList[0].id] ?? v.basePrice) || 0
              : Number(v.basePrice) || 0;
          return {
            chocolateId: v.isCustomOption ? null : v.chocolateId,
            optionKey: v.isCustomOption
              ? toSlug(v.customLabel || v.optionKey) || v.optionKey
              : v.optionKey,
            customLabel: v.customLabel.trim() || null,
            description: v.description.trim() || null,
            imageUrl: v.imageUrl,
            basePrice: base,
            isEnabled: v.isEnabled,
            isCustomOption: v.isCustomOption,
            colorPrimary: v.isCustomOption ? v.colorPrimary : null,
            colorSecondary: v.isCustomOption && v.colorSecondary ? v.colorSecondary : null,
            sizePrices: Object.fromEntries(
              activeSizeList.map((s) => [s.id, Number(v.sizePrices[s.id] ?? base) || 0]),
            ),
          };
        }),
        extras: assignedExtras
          .filter((ex) => ex.enabled)
          .map((ex) => ({ extraId: ex.extraId, price: Number(ex.price) || 0 })),
      };

      const url = isNew ? "/api/admin/products" : `/api/admin/products/${product.id}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { product?: StoreProduct; error?: string };
      if (!res.ok || !json.product) {
        const msg = json.error || "Unable to save product.";
        setError(msg);
        notify(msg, "error");
        return;
      }

      notify(isNew ? `Created "${json.product.name}".` : `Saved "${json.product.name}".`);
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
      notify("Network error while saving product.", "error");
    } finally {
      setSaving(false);
    }
  };

  const unusedChocolates = chocolates.filter(
    (c) => !variants.some((v) => !v.isCustomOption && (v.chocolateId === c.id || v.optionKey === c.id)),
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div role="alert" className="rounded-2xl border border-berry bg-berry/10 px-4 py-3 text-sm font-bold text-berry">
          {error}
        </div>
      )}

      {/* 1. Core details */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-chocolate">Product Information</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="prod-name" className="block text-xs font-bold tracking-wide text-chocolate/75 uppercase">
              Dessert Name *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (!slugTouched) setSlug(toSlug(val));
              }}
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-2.5 text-sm font-semibold text-chocolate outline-none focus:border-berry"
            />
          </div>

          <div>
            <label htmlFor="prod-slug" className="block text-xs font-bold tracking-wide text-chocolate/75 uppercase">
              URL Slug
            </label>
            <input
              id="prod-slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(toSlug(e.target.value));
              }}
              placeholder="e.g. brownie-bowl"
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-2.5 text-sm font-mono text-chocolate outline-none focus:border-berry"
            />
          </div>

          <div>
            <label htmlFor="prod-kind" className="block text-xs font-bold tracking-wide text-chocolate/75 uppercase">
              Category
            </label>
            <input
              id="prod-kind"
              type="text"
              list="product-kinds"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-2.5 text-sm font-semibold text-chocolate outline-none focus:border-berry"
            />
            <datalist id="product-kinds">
              <option value="brownie" />
              <option value="strawberry" />
              <option value="fruit" />
            </datalist>
          </div>

          <div>
            <label htmlFor="prod-order" className="block text-xs font-bold tracking-wide text-chocolate/75 uppercase">
              Display Order
            </label>
            <input
              id="prod-order"
              type="number"
              min={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-2.5 text-sm font-semibold text-chocolate outline-none focus:border-berry"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="prod-about" className="block text-xs font-bold tracking-wide text-chocolate/75 uppercase">
              Description Template *
            </label>
            <textarea
              id="prod-about"
              rows={2}
              required
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-4 py-2.5 text-sm font-medium text-chocolate outline-none focus:border-berry"
            />
            <p className="mt-1 text-xs text-chocolate/65">
              Tip: Use <code className="rounded bg-wafer/70 px-1.5 py-0.5 font-mono">{"{chocolate}"}</code> where the selected chocolate name should appear automatically.
            </p>
          </div>

          <div className="md:col-span-2">
            <ImageUploader label="Main Product Image" value={imageUrl} onChange={setImageUrl} />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 md:col-span-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-chocolate">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="size-4 accent-berry"
              />
              Available for customers
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-chocolate">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="size-4 accent-berry"
              />
              Feature on homepage grid
            </label>
          </div>
        </div>
      </section>

      {/* 2. Sizes */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-chocolate">Sizes &amp; Servings</h2>
            <p className="text-xs font-medium text-chocolate/70">
              Enable sizes if this dessert comes in multiple sizes (e.g. Regular &amp; Large). Leave unchecked for single-price desserts.
            </p>
          </div>
          <Link href="/admin/sizes" className="text-xs font-bold text-berry hover:underline">
            Manage global sizes →
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sizes.map((s) => {
            const state = selectedSizes[s.id];
            const checked = Boolean(state?.enabled);
            return (
              <div
                key={s.id}
                className={`rounded-2xl border p-3.5 transition ${
                  checked
                    ? "border-berry/40 bg-[#fffaf2]"
                    : "border-chocolate/12 bg-[#fffaf2]/50 opacity-80"
                }`}
              >
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-sm font-bold text-chocolate">
                    {s.label} <span className="text-xs font-normal text-chocolate/65">({s.servings})</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSize(s.id)}
                    className="size-4 accent-berry"
                  />
                </label>
                {checked && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={state.labelOverride}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({
                          ...prev,
                          [s.id]: { ...prev[s.id], labelOverride: e.target.value },
                        }))
                      }
                      placeholder="Label"
                      className="rounded-lg border border-chocolate/15 bg-cream px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={state.servingsOverride}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({
                          ...prev,
                          [s.id]: { ...prev[s.id], servingsOverride: e.target.value },
                        }))
                      }
                      placeholder="Servings"
                      className="rounded-lg border border-chocolate/15 bg-cream px-2.5 py-1.5 text-xs font-semibold"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Chocolate Options, Custom Options & Pricing Matrix */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-chocolate">Chocolate Options, Variants &amp; Pricing</h2>
            <p className="text-xs font-medium text-chocolate/70">
              Configure which flavors this dessert offers, custom display names (like Dark Fantasy), per-size pricing, and option images.
            </p>
          </div>
          <button
            type="button"
            onClick={addCustomOption}
            className="rounded-full border border-chocolate/25 bg-[#fffaf2] px-4 py-2 text-xs font-bold text-chocolate transition hover:bg-wafer/60"
          >
            + Add Custom Product Option
          </button>
        </div>

        {unusedChocolates.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-chocolate/10 bg-[#fffaf2] p-3">
            <span className="text-xs font-bold text-chocolate/70">Add chocolate flavor:</span>
            {unusedChocolates.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => addGlobalChocolate(c)}
                className="inline-flex items-center gap-1.5 rounded-full border border-chocolate/20 bg-cream px-3 py-1 text-xs font-bold text-chocolate transition hover:bg-pink/50"
              >
                <span
                  className="size-3 rounded-full border border-chocolate/40"
                  style={{ background: c.colorPrimary }}
                />
                + {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-4">
          {variants.map((variant) => {
            const globalChoc = chocolates.find(
              (c) => c.id === variant.chocolateId || c.id === variant.optionKey,
            );
            return (
              <div
                key={variant.key}
                className={`rounded-2xl border p-4 transition ${
                  variant.isEnabled
                    ? "border-chocolate/15 bg-[#fffaf2]"
                    : "border-chocolate/10 bg-cream/60 opacity-70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-chocolate/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="size-5 shrink-0 rounded-full border border-chocolate/40"
                      style={{
                        background: variant.isCustomOption
                          ? variant.colorPrimary
                          : globalChoc?.colorPrimary ?? "#8a4420",
                      }}
                    />
                    <span className="text-sm font-extrabold text-chocolate">
                      {variant.isCustomOption
                        ? variant.customLabel || "Custom Option"
                        : globalChoc?.name ?? variant.optionKey}
                    </span>
                    {variant.isCustomOption && (
                      <span className="rounded-full bg-vanilla px-2.5 py-0.5 text-[11px] font-bold text-chocolate">
                        Product-specific
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-chocolate">
                      <input
                        type="checkbox"
                        checked={variant.isEnabled}
                        onChange={(e) => updateVariant(variant.key, { isEnabled: e.target.checked })}
                        className="size-4 accent-berry"
                      />
                      Enabled
                    </label>
                    <button
                      type="button"
                      onClick={() => removeVariant(variant.key)}
                      className="text-xs font-bold text-berry hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-5">
                    <div>
                      <label className="block text-[11px] font-bold tracking-wide text-chocolate/70 uppercase">
                        {variant.isCustomOption ? "Option Name *" : "Custom Label (optional)"}
                      </label>
                      <input
                        type="text"
                        required={variant.isCustomOption}
                        value={variant.customLabel}
                        onChange={(e) => updateVariant(variant.key, { customLabel: e.target.value })}
                        placeholder={
                          variant.isCustomOption
                            ? "e.g. Hazelnut Crunch"
                            : `Leave empty for "${globalChoc?.name ?? variant.optionKey}"`
                        }
                        className="mt-1 w-full rounded-xl border border-chocolate/15 bg-cream px-3 py-2 text-xs font-semibold text-chocolate outline-none focus:border-berry"
                      />
                    </div>

                    {variant.isCustomOption && (
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs font-semibold">
                          <span>Swatch</span>
                          <input
                            type="color"
                            value={variant.colorPrimary}
                            onChange={(e) => updateVariant(variant.key, { colorPrimary: e.target.value })}
                            className="h-7 w-9 cursor-pointer rounded border border-chocolate/20"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 text-xs font-semibold">
                          <span>2nd Tone</span>
                          <input
                            type="color"
                            value={variant.colorSecondary || "#37120a"}
                            onChange={(e) => updateVariant(variant.key, { colorSecondary: e.target.value })}
                            className="h-7 w-9 cursor-pointer rounded border border-chocolate/20"
                          />
                        </label>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold tracking-wide text-chocolate/70 uppercase">
                        Variant Description Override (optional)
                      </label>
                      <input
                        type="text"
                        value={variant.description}
                        onChange={(e) => updateVariant(variant.key, { description: e.target.value })}
                        placeholder="Uses product description template if blank"
                        className="mt-1 w-full rounded-xl border border-chocolate/15 bg-cream px-3 py-2 text-xs font-medium text-chocolate outline-none focus:border-berry"
                      />
                    </div>
                  </div>

                  {/* Pricing inputs */}
                  <div className="lg:col-span-4">
                    <p className="text-[11px] font-bold tracking-wide text-chocolate/70 uppercase">
                      {activeSizeList.length > 0 ? "Price by Size (₹)" : "Price (₹)"}
                    </p>
                    {activeSizeList.length > 0 ? (
                      <div className="mt-1.5 grid grid-cols-2 gap-2">
                        {activeSizeList.map((s) => (
                          <div key={s.id}>
                            <label className="block text-[11px] font-semibold text-chocolate/70">
                              {selectedSizes[s.id]?.labelOverride || s.label}
                            </label>
                            <input
                              type="number"
                              min={0}
                              required
                              value={variant.sizePrices[s.id] ?? variant.basePrice}
                              onChange={(e) =>
                                updateVariant(variant.key, {
                                  sizePrices: {
                                    ...variant.sizePrices,
                                    [s.id]: Number(e.target.value),
                                  },
                                })
                              }
                              className="mt-0.5 w-full rounded-xl border border-chocolate/15 bg-cream px-3 py-2 text-sm font-bold text-chocolate outline-none focus:border-berry"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="number"
                        min={0}
                        required
                        value={variant.basePrice}
                        onChange={(e) => updateVariant(variant.key, { basePrice: Number(e.target.value) })}
                        className="mt-1.5 w-full rounded-xl border border-chocolate/15 bg-cream px-3 py-2 text-sm font-bold text-chocolate outline-none focus:border-berry"
                      />
                    )}
                  </div>

                  {/* Variant-specific image */}
                  <div className="lg:col-span-3">
                    <p className="mb-1.5 text-[11px] font-bold tracking-wide text-chocolate/70 uppercase">
                      Option Photo (optional)
                    </p>
                    <ImageUploader
                      compact
                      label={`${variant.optionKey} photo`}
                      value={variant.imageUrl}
                      onChange={(nextUrl) => updateVariant(variant.key, { imageUrl: nextUrl })}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Extras assignment */}
      <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-chocolate">Assigned Extras &amp; Add-ons</h2>
            <p className="text-xs font-medium text-chocolate/70">
              Select which extras appear on this dessert and customize their price on this dessert if needed.
            </p>
          </div>
          <Link href="/admin/extras" className="text-xs font-bold text-berry hover:underline">
            Manage global extras →
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assignedExtras.map((extra) => (
            <div
              key={extra.extraId}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                extra.enabled
                  ? "border-berry/40 bg-[#fffaf2]"
                  : "border-chocolate/12 bg-[#fffaf2]/50 opacity-80"
              }`}
            >
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-chocolate">
                <input
                  type="checkbox"
                  checked={extra.enabled}
                  onChange={(e) =>
                    setAssignedExtras((prev) =>
                      prev.map((item) =>
                        item.extraId === extra.extraId
                          ? { ...item, enabled: e.target.checked }
                          : item,
                      ),
                    )
                  }
                  className="size-4 accent-berry"
                />
                <span>{extra.name}</span>
              </label>

              {extra.enabled && (
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-chocolate/70">₹</span>
                  <input
                    type="number"
                    min={0}
                    aria-label={`${extra.name} price`}
                    value={extra.price}
                    onChange={(e) =>
                      setAssignedExtras((prev) =>
                        prev.map((item) =>
                          item.extraId === extra.extraId
                            ? { ...item, price: Number(e.target.value) }
                            : item,
                        ),
                      )
                    }
                    className="w-20 rounded-lg border border-chocolate/15 bg-cream px-2.5 py-1 text-right text-sm font-bold text-chocolate outline-none focus:border-berry"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Save Footer */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-chocolate/15 bg-cream/95 px-5 py-3.5 shadow-lg backdrop-blur-sm">
        <Link
          href="/admin/products"
          className="rounded-full border border-chocolate/20 px-5 py-2.5 text-sm font-bold text-chocolate transition hover:bg-wafer/60"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-full bg-berry px-7 py-2.5 text-sm font-bold text-cream shadow-sm transition hover:bg-berry-deep disabled:opacity-50"
        >
          {saving ? "Saving…" : isNew ? "Create Dessert" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
