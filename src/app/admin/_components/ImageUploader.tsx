"use client";

import { useRef, useState } from "react";
import { resolveImageUrl } from "@/lib/static-images";
import { useToast } from "./ToastContext";

export function ImageUploader({
  value,
  onChange,
  label = "Image",
  compact = false,
}: {
  value: string | null | undefined;
  onChange: (nextUrl: string | null) => void;
  label?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { notify } = useToast();

  const resolved = value ? resolveImageUrl(value) : null;

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify(data.error || "Image upload failed.", "error");
        return;
      }
      onChange(data.url);
      notify("Image uploaded.");
    } catch {
      notify("Image upload failed.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={compact ? "flex items-center gap-3" : "space-y-2"}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      {!compact && <p className="text-xs font-bold tracking-wide text-chocolate/70 uppercase">{label}</p>}
      <div className={`flex items-center gap-3 ${compact ? "" : "rounded-2xl border border-chocolate/15 bg-[#fffaf2] p-3"}`}>
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-chocolate/10 bg-cream ${
            compact ? "size-12" : "size-16"
          }`}
        >
          {resolved ? (
            // eslint-disable-next-line @next/next/no-img-element -- dynamic admin upload preview
            <img src={resolved.src} alt={label} className="size-full object-contain p-1" />
          ) : (
            <span className="text-[11px] font-semibold text-chocolate/45">None</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-full bg-chocolate px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-chocolate/90 disabled:opacity-50"
          >
            {uploading ? "Uploading…" : value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange(null)}
              className="rounded-full border border-chocolate/20 px-3 py-1.5 text-xs font-semibold text-chocolate transition hover:bg-pink/40 disabled:opacity-50"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
