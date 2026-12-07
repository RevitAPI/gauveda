"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import {
  createContext,
  startTransition,
  useContext,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import type { ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";
import { Button, type ButtonSize, type ButtonVariant } from "./button";

const controlBase =
  "w-full rounded-xl border border-earth-800/15 bg-white px-3.5 text-[15px] text-earth-900 " +
  "placeholder:text-earth-400/70 transition-colors focus:border-ghee-500 focus:outline-none " +
  "focus:ring-2 focus:ring-ghee-400/30 disabled:bg-cream-100 aria-[invalid=true]:border-kumkum-500";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea rows={rows} className={cn(controlBase, "py-2.5 leading-6", className)} {...props} />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(controlBase, "h-11 pr-8", className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("text-earth-800 mb-1.5 block text-sm font-medium", className)}
      {...props}
    />
  );
}

type FieldProps = {
  label: string;
  name: string;
  hint?: ReactNode;
  errors?: string[];
  className?: string;
  required?: boolean;
  children: ReactNode;
};

/** Label + control + hint + error message. Children must use id={name}. */
export function Field({ label, name, hint, errors, className, required, children }: FieldProps) {
  return (
    <div className={className}>
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-kumkum-500 ml-0.5">*</span>}
      </Label>
      {children}
      {hint && !errors?.length && <p className="text-earth-500 mt-1 text-xs">{hint}</p>}
      {errors?.map((e) => (
        <p key={e} className="text-kumkum-600 mt-1 text-xs" role="alert">
          {e}
        </p>
      ))}
    </div>
  );
}

export function Checkbox({
  label,
  hint,
  className,
  ...props
}: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input
        type="checkbox"
        className="accent-leaf-600 border-earth-800/30 mt-0.5 h-4 w-4 shrink-0 rounded"
        {...props}
      />
      <span>
        <span className="text-earth-900 block text-sm font-medium">{label}</span>
        {hint && <span className="text-earth-500 block text-xs">{hint}</span>}
      </span>
    </label>
  );
}

const PendingContext = createContext<boolean | null>(null);

/**
 * Form bound to a `useActionState` dispatcher that does NOT reset its fields after
 * submission (React 19 resets uncontrolled inputs for `<form action>`), so users keep
 * their input when validation fails. Pass `pending` from useActionState.
 */
export function ActionForm({
  action,
  pending,
  children,
  ...props
}: Omit<ComponentProps<"form">, "action" | "onSubmit"> & {
  action: (formData: FormData) => void;
  pending: boolean;
}) {
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => action(formData));
  }
  return (
    <PendingContext.Provider value={pending}>
      <form onSubmit={onSubmit} noValidate {...props}>
        {children}
      </form>
    </PendingContext.Provider>
  );
}

export function SubmitButton({
  children,
  pendingText,
  variant,
  size,
  className,
}: {
  children: ReactNode;
  pendingText?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const status = useFormStatus();
  const contextPending = useContext(PendingContext);
  const pending = contextPending ?? status.pending;
  return (
    <Button type="submit" disabled={pending} variant={variant} size={size} className={className}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {pending && pendingText ? pendingText : children}
    </Button>
  );
}

export function FormAlert({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <div
        role="alert"
        className="border-kumkum-500/30 bg-kumkum-500/5 text-kumkum-600 rounded-xl border px-4 py-3 text-sm"
      >
        {state.error}
      </div>
    );
  }
  if (state.ok && state.message) {
    return (
      <div
        role="status"
        className="border-leaf-500/30 bg-leaf-50 text-leaf-700 rounded-xl border px-4 py-3 text-sm"
      >
        {state.message}
      </div>
    );
  }
  return null;
}
