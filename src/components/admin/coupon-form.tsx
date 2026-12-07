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
} from "@/components/ui/form";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { Panel } from "./ui";

export type CouponValues = {
  code: string;
  description: string;
  type: "PERCENT" | "FLAT";
  value: string;
  minOrder: string;
  maxDiscount: string;
  startsAt: string;
  endsAt: string;
  usageLimit: string;
  perUserLimit: string;
  firstOrderOnly: boolean;
  isActive: boolean;
};

export function CouponForm({
  action,
  initial,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: CouponValues;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};
  const [type, setType] = useState<"PERCENT" | "FLAT">(initial?.type ?? "PERCENT");

  return (
    <ActionForm action={formAction} pending={pending} className="max-w-3xl space-y-6">
      <FormAlert state={state} />
      <Panel title="Coupon">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Code"
            name="code"
            errors={e.code}
            required
            hint="Customers type this at checkout"
          >
            <Input
              id="code"
              name="code"
              defaultValue={initial?.code}
              className="font-mono uppercase"
              placeholder="DIWALI10"
            />
          </Field>
          <Field
            label="Description"
            name="description"
            errors={e.description}
            hint="Internal / shown with the code"
          >
            <Input
              id="description"
              name="description"
              defaultValue={initial?.description}
              placeholder="Diwali offer — 10% off"
            />
          </Field>
          <Field label="Discount type" name="type" errors={e.type}>
            <Select
              id="type"
              name="type"
              value={type}
              onChange={(ev) => setType(ev.target.value as "PERCENT" | "FLAT")}
            >
              <option value="PERCENT">Percentage off</option>
              <option value="FLAT">Flat amount off (₹)</option>
            </Select>
          </Field>
          <Field
            label={type === "PERCENT" ? "Percent off" : "Amount off (₹)"}
            name="value"
            errors={e.value}
            required
          >
            <Input
              id="value"
              name="value"
              type="number"
              min={1}
              max={type === "PERCENT" ? 100 : undefined}
              step="any"
              defaultValue={initial?.value}
            />
          </Field>
          <Field
            label="Minimum order (₹)"
            name="minOrder"
            errors={e.minOrder}
            hint="0 for no minimum"
          >
            <Input
              id="minOrder"
              name="minOrder"
              type="number"
              min={0}
              step="any"
              defaultValue={initial?.minOrder ?? "0"}
            />
          </Field>
          {type === "PERCENT" && (
            <Field
              label="Maximum discount (₹)"
              name="maxDiscount"
              errors={e.maxDiscount}
              hint="Leave blank for no cap"
            >
              <Input
                id="maxDiscount"
                name="maxDiscount"
                type="number"
                min={0}
                step="any"
                defaultValue={initial?.maxDiscount}
              />
            </Field>
          )}
        </div>
      </Panel>
      <Panel title="Limits & validity">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts" name="startsAt" errors={e.startsAt} hint="Leave blank to start now">
            <Input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              defaultValue={initial?.startsAt}
            />
          </Field>
          <Field label="Ends" name="endsAt" errors={e.endsAt} hint="Leave blank for no expiry">
            <Input id="endsAt" name="endsAt" type="datetime-local" defaultValue={initial?.endsAt} />
          </Field>
          <Field
            label="Total uses allowed"
            name="usageLimit"
            errors={e.usageLimit}
            hint="Blank = unlimited"
          >
            <Input
              id="usageLimit"
              name="usageLimit"
              type="number"
              min={1}
              defaultValue={initial?.usageLimit}
            />
          </Field>
          <Field
            label="Uses per customer"
            name="perUserLimit"
            errors={e.perUserLimit}
            hint="Blank = unlimited"
          >
            <Input
              id="perUserLimit"
              name="perUserLimit"
              type="number"
              min={1}
              defaultValue={initial?.perUserLimit ?? "1"}
            />
          </Field>
          <Checkbox
            name="firstOrderOnly"
            label="First order only"
            hint="Only for customers with no previous orders"
            defaultChecked={initial?.firstOrderOnly}
          />
          <Checkbox name="isActive" label="Active" defaultChecked={initial?.isActive ?? true} />
        </div>
      </Panel>
      <SubmitButton pendingText="Saving…">Save coupon</SubmitButton>
    </ActionForm>
  );
}
