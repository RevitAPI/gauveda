"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { MapPin, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { deleteAddressAction, setDefaultAddressAction } from "@/server/actions/addresses";
import { AddressForm, AddressText, type AddressValues } from "./address-form";

export function AddressBook({
  addresses,
  defaults,
}: {
  addresses: AddressValues[];
  defaults: { fullName: string | null; phone: string | null };
}) {
  const [editing, setEditing] = useState<string | "new" | null>(addresses.length ? null : "new");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const run = (fn: () => Promise<unknown>) =>
    startTransition(async () => {
      await fn();
      router.refresh();
    });

  return (
    <div className="space-y-4">
      {addresses.map((a) =>
        editing === a.id ? (
          <div key={a.id} className="border-earth-800/10 rounded-2xl border bg-white p-6">
            <AddressForm
              address={a}
              onSaved={() => setEditing(null)}
              onCancel={() => setEditing(null)}
            />
          </div>
        ) : (
          <div
            key={a.id}
            className="border-earth-800/10 flex flex-wrap items-start justify-between gap-4 rounded-2xl border bg-white p-5"
          >
            <div className="flex gap-3">
              <MapPin className="text-leaf-600 mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <AddressText a={a} />
                {a.isDefault && (
                  <Badge tone="green" className="mt-2">
                    Default
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-1 text-xs font-medium">
              {!a.isDefault && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => setDefaultAddressAction(a.id))}
                  className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5"
                >
                  Make default
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditing(a.id)}
                className="text-earth-700 hover:bg-earth-800/5 rounded-lg px-2.5 py-1.5"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => deleteAddressAction(a.id))}
                className="text-kumkum-600 hover:bg-kumkum-500/10 rounded-lg px-2.5 py-1.5"
              >
                Delete
              </button>
            </div>
          </div>
        ),
      )}

      {editing === "new" ? (
        <div className="border-earth-800/10 rounded-2xl border bg-white p-6">
          <h3 className="mb-4 font-sans font-semibold">New address</h3>
          <AddressForm
            defaults={defaults}
            onSaved={() => setEditing(null)}
            onCancel={addresses.length ? () => setEditing(null) : undefined}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="border-earth-800/20 text-earth-700 hover:border-earth-800/40 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed py-5 text-sm font-medium"
        >
          <Plus className="h-4 w-4" /> Add a new address
        </button>
      )}
    </div>
  );
}
