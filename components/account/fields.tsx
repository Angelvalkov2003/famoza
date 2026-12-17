import type { FormState } from "@/lib/admin/form";

export function TextField({
  label,
  name,
  type = "text",
  required = false,
  optional = false,
  defaultValue,
  autoComplete,
  hint,
  inputMode,
  minLength,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  /** Shows "(по желание)" after the label. */
  optional?: boolean;
  defaultValue?: string | null;
  autoComplete?: string;
  hint?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  minLength?: number;
  className?: string;
}) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-bad"> *</span>}
        {optional && <span className="text-ink-muted"> (по желание)</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? undefined}
        autoComplete={autoComplete}
        inputMode={inputMode}
        minLength={minLength}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="field"
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <p role="alert" className="border-l-4 border-bad bg-white p-3 text-sm font-medium text-bad">
        {state.error}
      </p>
    );
  }
  if (state.ok) {
    return (
      <p role="status" className="border-l-4 border-ok bg-white p-3 text-sm font-medium text-ok">
        {state.ok}
      </p>
    );
  }
  return null;
}

/** Narrow page frame for the sign-in, sign-up and password pages. */
export function AuthShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <div className="container-page py-10 lg:py-16">
      <div className="mx-auto max-w-xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
