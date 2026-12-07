"use client";

import { useActionState } from "react";
import { ActionForm, Field, FormAlert, Input, SubmitButton } from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { updateProfileAction } from "@/server/actions/account";

export function ProfileForm({ user }: { user: { name: string; email: string; phone: string } }) {
  const [state, action, pending] = useActionState(updateProfileAction, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <ActionForm action={action} pending={pending} className="space-y-5">
      <FormAlert state={state} />
      <Field label="Full name" name="name" errors={errors.name} required>
        <Input id="name" name="name" defaultValue={user.name} autoComplete="name" required />
      </Field>
      <Field label="Mobile number" name="phone" errors={errors.phone}>
        <Input id="phone" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" />
      </Field>
      <Field label="Email" name="email" errors={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={user.email}
          autoComplete="email"
        />
      </Field>
      <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
    </ActionForm>
  );
}
