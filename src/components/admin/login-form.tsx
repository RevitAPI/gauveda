"use client";

import { useActionState } from "react";
import { ActionForm, Field, FormAlert, Input, SubmitButton } from "@/components/ui/form";
import { initialActionState } from "@/lib/action-state";
import { adminLoginAction } from "@/server/actions/admin/auth";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminLoginAction, initialActionState);
  return (
    <ActionForm action={action} pending={pending} className="space-y-4">
      <FormAlert state={state} />
      <Field label="Email" name="email" errors={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Password" name="password" errors={state.fieldErrors?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <SubmitButton className="w-full" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </ActionForm>
  );
}
