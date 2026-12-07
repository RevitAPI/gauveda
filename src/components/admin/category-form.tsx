"use client";

import { useActionState, useState } from "react";
import {
  ActionForm,
  Checkbox,
  Field,
  FormAlert,
  Input,
  SubmitButton,
  Textarea,
} from "@/components/ui/form";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { slugify } from "@/lib/utils";
import { SingleImageField } from "./image-uploader";
import { Panel } from "./ui";

type Values = {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string;
  seoDescription: string;
};

export function CategoryForm({
  action,
  initial,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: Values;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const errors = state.fieldErrors ?? {};
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));

  return (
    <ActionForm action={formAction} pending={pending} className="max-w-3xl space-y-6">
      <FormAlert state={state} />
      <Panel title="Category details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" errors={errors.name} required>
            <Input
              id="name"
              name="name"
              defaultValue={initial?.name}
              onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
              required
            />
          </Field>
          <Field
            label="URL slug"
            name="slug"
            errors={errors.slug}
            hint={`/shop?category=${slug || "…"}`}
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
          <Field
            label="Description"
            name="description"
            errors={errors.description}
            className="sm:col-span-2"
          >
            <Textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={initial?.description}
            />
          </Field>
          <div className="sm:col-span-2">
            <p className="text-earth-800 mb-1.5 text-sm font-medium">Image</p>
            <SingleImageField
              name="imageUrl"
              defaultValue={initial?.imageUrl}
              errors={errors.imageUrl}
            />
          </div>
          <Field label="Sort order" name="sortOrder" errors={errors.sortOrder}>
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
          <div className="flex items-end pb-2">
            <Checkbox
              name="isActive"
              label="Visible in store"
              defaultChecked={initial?.isActive ?? true}
            />
          </div>
        </div>
      </Panel>
      <Panel title="Search engine listing">
        <div className="grid gap-4">
          <Field label="SEO title" name="seoTitle" errors={errors.seoTitle}>
            <Input id="seoTitle" name="seoTitle" defaultValue={initial?.seoTitle} maxLength={70} />
          </Field>
          <Field label="Meta description" name="seoDescription" errors={errors.seoDescription}>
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
      <SubmitButton pendingText="Saving…">Save category</SubmitButton>
    </ActionForm>
  );
}
