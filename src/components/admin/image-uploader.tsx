"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/form";

/** Uploads an image to /api/admin/uploads and returns its URL. */
export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/uploads", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed");
  return data.url;
}

/**
 * Upload a file or paste a URL. Calls onAdd with the resulting URL.
 */
export function ImageUploader({
  onAdd,
  label = "Add image",
}: {
  onAdd: (url: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of Array.from(files)) onAdd(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function addUrl() {
    const v = url.trim();
    if (!v) return;
    if (!v.startsWith("/") && !/^https?:\/\//.test(v)) {
      setError("Enter a full https:// URL or a /path");
      return;
    }
    onAdd(v);
    setUrl("");
    setError(null);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="border-earth-800/20 text-earth-700 hover:border-earth-800/40 flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-dashed px-4 text-sm font-medium"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Uploading…" : label}
        </button>
        <div className="flex flex-1 gap-2">
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="…or paste an image URL"
            aria-label="Image URL"
          />
          <button
            type="button"
            onClick={addUrl}
            className="border-earth-800/20 text-earth-700 hover:bg-earth-800/5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
            aria-label="Add image URL"
          >
            <Link2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      <p className="text-earth-500 text-xs">
        JPG, PNG, WebP or AVIF · max 5 MB · square images work best
      </p>
      {error && <p className="text-kumkum-600 text-xs">{error}</p>}
    </div>
  );
}

/** Single-image field (category, banner): preview + hidden input. */
export function SingleImageField({
  name,
  defaultValue,
  errors,
}: {
  name: string;
  defaultValue?: string | null;
  errors?: string[];
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={value} />
      {value && (
        <div className="bg-cream-100 relative flex items-center gap-3 rounded-xl p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary URLs */}
          <img src={value} alt="" className="h-16 w-24 rounded-lg object-cover" />
          <span className="text-earth-600 flex-1 truncate text-xs">{value}</span>
          <button
            type="button"
            onClick={() => setValue("")}
            className="text-kumkum-600 px-2 text-xs font-medium"
          >
            Remove
          </button>
        </div>
      )}
      <ImageUploader onAdd={setValue} label={value ? "Replace image" : "Upload image"} />
      {errors?.map((e) => (
        <p key={e} className="text-kumkum-600 text-xs">
          {e}
        </p>
      ))}
    </div>
  );
}
