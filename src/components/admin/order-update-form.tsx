"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  ActionForm,
  Field,
  FormAlert,
  Input,
  Select,
  SubmitButton,
  Textarea,
} from "@/components/ui/form";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { ORDER_STATUS_LABEL } from "@/lib/orders";

export function OrderUpdateForm({
  action,
  current,
  nextStatuses,
  shipping,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  current: OrderStatus;
  nextStatuses: OrderStatus[];
  shipping: { courierName: string; trackingNumber: string; trackingUrl: string };
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const [status, setStatus] = useState<OrderStatus>(nextStatuses[0] ?? current);
  // After a successful update the page re-renders with a new current status: move the
  // selector to the next step (without remounting, so the success message stays visible).
  const nextDefault = nextStatuses[0] ?? current;
  useEffect(() => setStatus(nextDefault), [current, nextDefault]);
  // Clear the note after each successful save so it isn't recorded twice.
  const [noteKey, setNoteKey] = useState(0);
  useEffect(() => {
    if (state.ok) setNoteKey((k) => k + 1);
  }, [state]);
  const e = state.fieldErrors ?? {};
  const showShipping =
    status === "SHIPPED" || ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(current);
  const final = nextStatuses.length === 0;

  return (
    <ActionForm action={formAction} pending={pending} className="space-y-4">
      <FormAlert state={state} />
      <Field label="Status" name="status" errors={e.status}>
        <Select
          id="status"
          name="status"
          value={status}
          onChange={(ev) => setStatus(ev.target.value as OrderStatus)}
        >
          <option value={current}>{ORDER_STATUS_LABEL[current]} (current)</option>
          {nextStatuses.map((s) => (
            <option key={s} value={s}>
              → {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
      </Field>
      {status === "CANCELLED" && (
        <p className="bg-kumkum-500/5 text-kumkum-600 rounded-lg px-3 py-2 text-xs">
          Cancelling returns the items to stock. Add the reason in the note.
        </p>
      )}
      {showShipping && (
        <div className="bg-cream-50 border-earth-800/10 space-y-3 rounded-xl border p-3">
          <Field label="Courier" name="courierName" errors={e.courierName}>
            <Input
              id="courierName"
              name="courierName"
              defaultValue={shipping.courierName}
              placeholder="e.g. Delhivery, India Post"
            />
          </Field>
          <Field
            label="AWB / tracking number"
            name="trackingNumber"
            errors={e.trackingNumber}
            required={status === "SHIPPED"}
          >
            <Input
              id="trackingNumber"
              name="trackingNumber"
              defaultValue={shipping.trackingNumber}
            />
          </Field>
          <Field
            label="Tracking link"
            name="trackingUrl"
            errors={e.trackingUrl}
            hint="Shown to the customer"
          >
            <Input
              id="trackingUrl"
              name="trackingUrl"
              type="url"
              defaultValue={shipping.trackingUrl}
              placeholder="https://"
            />
          </Field>
        </div>
      )}
      <Field
        label="Note"
        name="note"
        errors={e.note}
        hint={
          status === "CANCELLED" ? "Reason for cancellation" : "Optional — kept in order history"
        }
      >
        <Textarea key={noteKey} id="note" name="note" rows={2} />
      </Field>
      <SubmitButton pendingText="Saving…" className="w-full">
        {final && status === current
          ? "Save note"
          : status === current
            ? "Save details"
            : `Mark as ${ORDER_STATUS_LABEL[status].toLowerCase()}`}
      </SubmitButton>
    </ActionForm>
  );
}

export function MarkPaidButton({ action }: { action: () => Promise<ActionState> }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await action();
          router.refresh();
        })
      }
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <CheckCircle2 className="h-4 w-4" />
      )}
      Mark payment received
    </Button>
  );
}
