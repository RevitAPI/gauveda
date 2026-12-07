"use client";

import { useActionState, useState } from "react";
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
import { slugify } from "@/lib/utils";
import { SingleImageField } from "./image-uploader";
import { Panel } from "./ui";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

// ─── Banner ──────────────────────────────────────────────────

export type BannerValues = {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  sortOrder: number;
  isActive: boolean;
};

export function BannerForm({ action, initial }: { action: Action; initial?: BannerValues }) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  return (
    <ActionForm action={formAction} pending={pending} className="max-w-3xl space-y-6">
      <FormAlert state={state} />
      <Panel title="Slide content">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Eyebrow (small text above title)"
            name="eyebrow"
            errors={e.eyebrow}
            className="sm:col-span-2"
          >
            <Input id="eyebrow" name="eyebrow" defaultValue={initial?.eyebrow} />
          </Field>
          <Field label="Title" name="title" errors={e.title} required className="sm:col-span-2">
            <Input id="title" name="title" defaultValue={initial?.title} required />
          </Field>
          <Field label="Subtitle" name="subtitle" errors={e.subtitle} className="sm:col-span-2">
            <Textarea id="subtitle" name="subtitle" rows={2} defaultValue={initial?.subtitle} />
          </Field>
          <div className="sm:col-span-2">
            <p className="text-earth-800 mb-1.5 text-sm font-medium">
              Background image <span className="text-kumkum-500">*</span>
            </p>
            <SingleImageField
              name="imageUrl"
              defaultValue={initial?.imageUrl}
              errors={e.imageUrl}
            />
            <p className="text-earth-500 mt-1 text-xs">
              Wide landscape image, at least 1920×800 px.
            </p>
          </div>
        </div>
      </Panel>
      <Panel title="Buttons">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Primary button label" name="ctaLabel" errors={e.ctaLabel}>
            <Input id="ctaLabel" name="ctaLabel" defaultValue={initial?.ctaLabel} />
          </Field>
          <Field
            label="Primary button link"
            name="ctaHref"
            errors={e.ctaHref}
            hint="e.g. /shop?category=a2-desi-ghee"
          >
            <Input id="ctaHref" name="ctaHref" defaultValue={initial?.ctaHref} />
          </Field>
          <Field
            label="Secondary button label"
            name="secondaryCtaLabel"
            errors={e.secondaryCtaLabel}
          >
            <Input
              id="secondaryCtaLabel"
              name="secondaryCtaLabel"
              defaultValue={initial?.secondaryCtaLabel}
            />
          </Field>
          <Field label="Secondary button link" name="secondaryCtaHref" errors={e.secondaryCtaHref}>
            <Input
              id="secondaryCtaHref"
              name="secondaryCtaHref"
              defaultValue={initial?.secondaryCtaHref}
            />
          </Field>
          <Field label="Sort order" name="sortOrder" errors={e.sortOrder}>
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
          <div className="flex items-end pb-2">
            <Checkbox name="isActive" label="Active" defaultChecked={initial?.isActive ?? true} />
          </div>
        </div>
      </Panel>
      <SubmitButton pendingText="Saving…">Save banner</SubmitButton>
    </ActionForm>
  );
}

// ─── Testimonial ─────────────────────────────────────────────

export type TestimonialValues = {
  name: string;
  location: string;
  quote: string;
  rating: number;
  sortOrder: number;
  isActive: boolean;
};

export function TestimonialForm({
  action,
  initial,
}: {
  action: Action;
  initial?: TestimonialValues;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  return (
    <ActionForm action={formAction} pending={pending} className="max-w-2xl space-y-6">
      <FormAlert state={state} />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer name" name="name" errors={e.name} required>
            <Input id="name" name="name" defaultValue={initial?.name} required />
          </Field>
          <Field label="City" name="location" errors={e.location}>
            <Input id="location" name="location" defaultValue={initial?.location} />
          </Field>
          <Field label="Quote" name="quote" errors={e.quote} required className="sm:col-span-2">
            <Textarea id="quote" name="quote" rows={4} defaultValue={initial?.quote} required />
          </Field>
          <Field label="Rating" name="rating" errors={e.rating}>
            <Select id="rating" name="rating" defaultValue={initial?.rating ?? 5}>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} star{r > 1 ? "s" : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Sort order" name="sortOrder" errors={e.sortOrder}>
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
          <Checkbox
            name="isActive"
            label="Show on website"
            defaultChecked={initial?.isActive ?? true}
          />
        </div>
      </Panel>
      <SubmitButton pendingText="Saving…">Save testimonial</SubmitButton>
    </ActionForm>
  );
}

// ─── Page ────────────────────────────────────────────────────

export type PageValues = {
  title: string;
  slug: string;
  content: string;
  seoDescription: string;
  isPublished: boolean;
};

export function PageForm({ action, initial }: { action: Action; initial?: PageValues }) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const locked = initial?.slug === "our-story";

  return (
    <ActionForm action={formAction} pending={pending} className="max-w-4xl space-y-6">
      <FormAlert state={state} />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" name="title" errors={e.title} required>
            <Input
              id="title"
              name="title"
              defaultValue={initial?.title}
              onChange={(ev) => !initial && setSlug(slugify(ev.target.value))}
              required
            />
          </Field>
          <Field
            label="Slug"
            name="slug"
            errors={e.slug}
            required
            hint={
              locked ? "Used by the Our Story page — cannot be changed" : `/policies/${slug || "…"}`
            }
          >
            <Input
              id="slug"
              name="slug"
              value={slug}
              readOnly={locked}
              onChange={(ev) => setSlug(ev.target.value)}
              required
            />
          </Field>
          <Field
            label="Content"
            name="content"
            errors={e.content}
            required
            className="sm:col-span-2"
            hint="Formatting: ## Heading, ### Sub-heading, - bullet, 1. numbered, **bold**, *italic*, [link](https://…). Leave a blank line between paragraphs."
          >
            <Textarea
              id="content"
              name="content"
              rows={18}
              defaultValue={initial?.content}
              className="font-mono text-sm"
              required
            />
          </Field>
          <Field
            label="Meta description"
            name="seoDescription"
            errors={e.seoDescription}
            className="sm:col-span-2"
          >
            <Textarea
              id="seoDescription"
              name="seoDescription"
              rows={2}
              maxLength={170}
              defaultValue={initial?.seoDescription}
            />
          </Field>
          <Checkbox
            name="isPublished"
            label="Published"
            defaultChecked={initial?.isPublished ?? true}
          />
        </div>
      </Panel>
      <SubmitButton pendingText="Saving…">Save page</SubmitButton>
    </ActionForm>
  );
}
