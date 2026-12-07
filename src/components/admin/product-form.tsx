"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2, X } from "lucide-react";
import {
  ActionForm,
  Checkbox,
  Field,
  FormAlert,
  Input,
  Select,
  SubmitButton,
  Textarea,
} from "@/components/ui/form";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { cn, slugify } from "@/lib/utils";
import { ImageUploader } from "./image-uploader";
import { Panel } from "./ui";

type VariantRow = {
  key: string;
  id?: string;
  name: string;
  sku: string;
  price: string;
  mrp: string;
  stock: string;
  weightGrams: string;
  isDefault: boolean;
  isActive: boolean;
};

type ImageRow = { url: string; alt: string };
type SpecRow = { label: string; value: string };

export type ProductFormValues = {
  name: string;
  slug: string;
  categoryId: string;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  tagline: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  ingredients: string;
  usage: string;
  storage: string;
  specs: SpecRow[];
  gstRate: string;
  hsnCode: string;
  isFeatured: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  variants: Omit<VariantRow, "key">[];
  images: ImageRow[];
};

let keySeq = 0;
const newKey = () => `v${++keySeq}`;

const emptyVariant = (): VariantRow => ({
  key: newKey(),
  name: "",
  sku: "",
  price: "",
  mrp: "",
  stock: "0",
  weightGrams: "",
  isDefault: false,
  isActive: true,
});

export function ProductForm({
  action,
  categories,
  initial,
  defaultGstRate,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  categories: { id: string; name: string }[];
  initial?: ProductFormValues;
  defaultGstRate: number;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const errors = state.fieldErrors ?? {};

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [variants, setVariants] = useState<VariantRow[]>(
    initial?.variants.length
      ? initial.variants.map((v) => ({ ...v, key: newKey() }))
      : [emptyVariant()],
  );
  const [images, setImages] = useState<ImageRow[]>(initial?.images ?? []);
  const [highlights, setHighlights] = useState<string[]>(initial?.highlights ?? []);
  const [specs, setSpecs] = useState<SpecRow[]>(initial?.specs ?? []);

  const updateVariant = (key: string, patch: Partial<VariantRow>) =>
    setVariants((vs) =>
      vs.map((v) =>
        v.key === key ? { ...v, ...patch } : patch.isDefault ? { ...v, isDefault: false } : v,
      ),
    );

  const moveImage = (i: number, dir: -1 | 1) =>
    setImages((imgs) => {
      const next = [...imgs];
      const j = i + dir;
      if (j < 0 || j >= next.length) return imgs;
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });

  const variantsJson = JSON.stringify(variants.map(({ key: _key, ...v }) => v));

  return (
    <ActionForm action={formAction} pending={pending} className="space-y-6">
      <input type="hidden" name="variants" value={variantsJson} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input
        type="hidden"
        name="highlights"
        value={JSON.stringify(highlights.filter((h) => h.trim()))}
      />
      <input
        type="hidden"
        name="specs"
        value={JSON.stringify(specs.filter((s) => s.label.trim() && s.value.trim()))}
      />

      <FormAlert state={state} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Panel title="Basic details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Product name"
                name="name"
                errors={errors.name}
                required
                className="sm:col-span-2"
              >
                <Input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                  required
                />
              </Field>
              <Field
                label="URL slug"
                name="slug"
                errors={errors.slug}
                hint={`/products/${slug || "…"}`}
                required
              >
                <Input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  required
                />
              </Field>
              <Field label="Tagline" name="tagline" errors={errors.tagline}>
                <Input
                  id="tagline"
                  name="tagline"
                  defaultValue={initial?.tagline}
                  placeholder="Pure by Nature • Preservative Free"
                />
              </Field>
              <Field
                label="Short description"
                name="shortDescription"
                errors={errors.shortDescription}
                hint="Shown near the price and on social previews (max 300 chars)"
                className="sm:col-span-2"
              >
                <Textarea
                  id="shortDescription"
                  name="shortDescription"
                  rows={2}
                  defaultValue={initial?.shortDescription}
                />
              </Field>
              <Field
                label="Full description"
                name="description"
                errors={errors.description}
                required
                hint="Supports ## headings, - bullet lists and **bold**"
                className="sm:col-span-2"
              >
                <Textarea
                  id="description"
                  name="description"
                  rows={8}
                  defaultValue={initial?.description}
                  required
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="Images"
            description="First image is the main image. Drag order with the arrows."
          >
            {images.length > 0 && (
              <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, i) => (
                  <li
                    key={`${img.url}-${i}`}
                    className="border-earth-800/10 overflow-hidden rounded-xl border"
                  >
                    <div className="bg-cream-100 relative aspect-square">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                      <img src={img.url} alt="" className="h-full w-full object-cover" />
                      {i === 0 && (
                        <span className="bg-earth-800 text-cream-50 absolute top-2 left-2 rounded px-1.5 py-0.5 text-[10px] font-semibold">
                          MAIN
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5 p-2">
                      <input
                        value={img.alt}
                        onChange={(e) =>
                          setImages((imgs) =>
                            imgs.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)),
                          )
                        }
                        placeholder="Alt text"
                        className="border-earth-800/10 w-full rounded-md border px-2 py-1 text-xs"
                        aria-label="Image alt text"
                      />
                      <div className="flex justify-between">
                        <span className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => moveImage(i, -1)}
                            aria-label="Move left"
                            className="hover:bg-earth-800/5 rounded p-1"
                          >
                            <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(i, 1)}
                            aria-label="Move right"
                            className="hover:bg-earth-800/5 rounded p-1"
                          >
                            <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                          </button>
                        </span>
                        <button
                          type="button"
                          onClick={() => setImages((imgs) => imgs.filter((_, j) => j !== i))}
                          aria-label="Remove image"
                          className="text-kumkum-600 hover:bg-kumkum-500/10 rounded p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <ImageUploader
              onAdd={(url) => setImages((imgs) => [...imgs, { url, alt: name }])}
              label="Upload images"
            />
          </Panel>

          <Panel title="Variants & pricing" description="Sizes or pack options. Prices in ₹.">
            {(errors.variants ?? []).map((e) => (
              <p key={e} className="text-kumkum-600 mb-3 text-sm">
                {e}
              </p>
            ))}
            <div className="space-y-3">
              {variants.map((v, i) => (
                <div
                  key={v.key}
                  className={cn(
                    "border-earth-800/10 rounded-xl border p-4",
                    !v.isActive && "opacity-60",
                  )}
                >
                  <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <VariantInput
                      label="Name"
                      value={v.name}
                      placeholder="500 g"
                      onChange={(x) => updateVariant(v.key, { name: x })}
                      className="lg:col-span-2"
                    />
                    <VariantInput
                      label="SKU"
                      value={v.sku}
                      placeholder="GV-GHEE-500"
                      onChange={(x) => updateVariant(v.key, { sku: x.toUpperCase() })}
                    />
                    <VariantInput
                      label="Price ₹"
                      value={v.price}
                      type="number"
                      onChange={(x) => updateVariant(v.key, { price: x })}
                    />
                    <VariantInput
                      label="MRP ₹"
                      value={v.mrp}
                      type="number"
                      onChange={(x) => updateVariant(v.key, { mrp: x })}
                    />
                    <VariantInput
                      label="Stock"
                      value={v.stock}
                      type="number"
                      onChange={(x) => updateVariant(v.key, { stock: x })}
                    />
                    <VariantInput
                      label="Ship weight (g)"
                      value={v.weightGrams}
                      type="number"
                      onChange={(x) => updateVariant(v.key, { weightGrams: x })}
                      className="lg:col-span-2"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => updateVariant(v.key, { isDefault: true })}
                      className={cn(
                        "inline-flex items-center gap-1 font-medium",
                        v.isDefault || (i === 0 && !variants.some((x) => x.isDefault))
                          ? "text-ghee-600"
                          : "text-earth-500",
                      )}
                    >
                      <Star
                        className={cn(
                          "h-3.5 w-3.5",
                          (v.isDefault || (i === 0 && !variants.some((x) => x.isDefault))) &&
                            "fill-ghee-500",
                        )}
                      />
                      Default
                    </button>
                    <label className="text-earth-600 inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={v.isActive}
                        onChange={(e) => updateVariant(v.key, { isActive: e.target.checked })}
                        className="accent-leaf-600"
                      />
                      Visible
                    </label>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setVariants((vs) => vs.filter((x) => x.key !== v.key))}
                        className="text-kumkum-600 ml-auto inline-flex items-center gap-1 font-medium"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setVariants((vs) => [...vs, emptyVariant()])}
              className="text-leaf-600 mt-3 inline-flex items-center gap-1.5 text-sm font-medium"
            >
              <Plus className="h-4 w-4" /> Add variant
            </button>
          </Panel>

          <Panel title="Highlights & specifications">
            <p className="text-earth-800 mb-2 text-sm font-medium">Key highlights</p>
            <div className="space-y-2">
              {highlights.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={h}
                    onChange={(e) =>
                      setHighlights((hs) => hs.map((x, j) => (j === i ? e.target.value : x)))
                    }
                    aria-label={`Highlight ${i + 1}`}
                  />
                  <RemoveButton
                    onClick={() => setHighlights((hs) => hs.filter((_, j) => j !== i))}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setHighlights((hs) => [...hs, ""])}
              className="text-leaf-600 mt-2 inline-flex items-center gap-1.5 text-sm font-medium"
            >
              <Plus className="h-4 w-4" /> Add highlight
            </button>

            <p className="text-earth-800 mt-6 mb-2 text-sm font-medium">Specifications</p>
            <div className="space-y-2">
              {specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={s.label}
                    placeholder="Label (e.g. Dimensions)"
                    onChange={(e) =>
                      setSpecs((ss) =>
                        ss.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                      )
                    }
                    aria-label="Spec label"
                  />
                  <Input
                    value={s.value}
                    placeholder="Value (e.g. ~4 inches)"
                    onChange={(e) =>
                      setSpecs((ss) =>
                        ss.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)),
                      )
                    }
                    aria-label="Spec value"
                  />
                  <RemoveButton onClick={() => setSpecs((ss) => ss.filter((_, j) => j !== i))} />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSpecs((ss) => [...ss, { label: "", value: "" }])}
              className="text-leaf-600 mt-2 inline-flex items-center gap-1.5 text-sm font-medium"
            >
              <Plus className="h-4 w-4" /> Add specification
            </button>
          </Panel>

          <Panel title="More information">
            <div className="grid gap-4">
              <Field label="Ingredients" name="ingredients" errors={errors.ingredients}>
                <Textarea
                  id="ingredients"
                  name="ingredients"
                  rows={2}
                  defaultValue={initial?.ingredients}
                />
              </Field>
              <Field label="How to use" name="usage" errors={errors.usage}>
                <Textarea id="usage" name="usage" rows={3} defaultValue={initial?.usage} />
              </Field>
              <Field label="Storage" name="storage" errors={errors.storage}>
                <Textarea id="storage" name="storage" rows={2} defaultValue={initial?.storage} />
              </Field>
            </div>
          </Panel>

          <Panel title="Search engine listing">
            <div className="grid gap-4">
              <Field
                label="SEO title"
                name="seoTitle"
                errors={errors.seoTitle}
                hint="Up to 70 characters. Defaults to product name."
              >
                <Input
                  id="seoTitle"
                  name="seoTitle"
                  defaultValue={initial?.seoTitle}
                  maxLength={70}
                />
              </Field>
              <Field
                label="Meta description"
                name="seoDescription"
                errors={errors.seoDescription}
                hint="Up to 170 characters"
              >
                <Textarea
                  id="seoDescription"
                  name="seoDescription"
                  rows={2}
                  defaultValue={initial?.seoDescription}
                  maxLength={170}
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Panel title="Publish">
            <div className="space-y-4">
              <Field label="Status" name="status" errors={errors.status}>
                <Select id="status" name="status" defaultValue={initial?.status ?? "DRAFT"}>
                  <option value="ACTIVE">Active — visible in store</option>
                  <option value="DRAFT">Draft — hidden</option>
                  <option value="ARCHIVED">Archived — hidden</option>
                </Select>
              </Field>
              <Field label="Category" name="categoryId" errors={errors.categoryId} required>
                <Select
                  id="categoryId"
                  name="categoryId"
                  defaultValue={initial?.categoryId ?? ""}
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Checkbox
                name="isFeatured"
                label="Featured"
                hint="Show on the home page bestsellers"
                defaultChecked={initial?.isFeatured}
              />
              <Field
                label="Sort order"
                name="sortOrder"
                errors={errors.sortOrder}
                hint="Lower numbers appear first"
              >
                <Input
                  id="sortOrder"
                  name="sortOrder"
                  type="number"
                  min={0}
                  defaultValue={initial?.sortOrder ?? 0}
                />
              </Field>
              <SubmitButton className="w-full" pendingText="Saving…">
                Save product
              </SubmitButton>
            </div>
          </Panel>
          <Panel title="Tax">
            <div className="space-y-4">
              <Field
                label="GST rate (%)"
                name="gstRate"
                errors={errors.gstRate}
                hint={`Leave blank to use store default (${defaultGstRate}%)`}
              >
                <Input
                  id="gstRate"
                  name="gstRate"
                  type="number"
                  step="0.01"
                  min={0}
                  max={28}
                  defaultValue={initial?.gstRate}
                />
              </Field>
              <Field label="HSN code" name="hsnCode" errors={errors.hsnCode}>
                <Input
                  id="hsnCode"
                  name="hsnCode"
                  defaultValue={initial?.hsnCode}
                  placeholder="0405"
                />
              </Field>
            </div>
          </Panel>
        </div>
      </div>
    </ActionForm>
  );
}

function VariantInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="text-earth-500 mb-1 block text-xs">{label}</span>
      <Input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? "any" : undefined}
        className="h-10"
      />
    </label>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Remove"
      className="text-earth-500 hover:text-kumkum-600 hover:bg-kumkum-500/10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
    >
      <X className="h-4 w-4" />
    </button>
  );
}
