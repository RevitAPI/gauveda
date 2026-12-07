"use client";

import { useActionState } from "react";
import { ActionForm, Field, FormAlert, Select, SubmitButton, Textarea } from "@/components/ui/form";
import { initialActionState, type ActionState } from "@/lib/action-state";

export function EnquiryUpdateForm({
  action,
  status,
  adminNotes,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  status: string;
  adminNotes: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  return (
    <ActionForm action={formAction} pending={pending} className="space-y-4">
      <FormAlert state={state} />
      <Field label="Status" name="status" errors={state.fieldErrors?.status}>
        <Select id="status" name="status" defaultValue={status}>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="CLOSED">Closed</option>
        </Select>
      </Field>
      <Field label="Internal notes" name="adminNotes" hint="Only visible to admins">
        <Textarea id="adminNotes" name="adminNotes" rows={6} defaultValue={adminNotes} />
      </Field>
      <SubmitButton pendingText="Saving…">Update enquiry</SubmitButton>
    </ActionForm>
  );
}
