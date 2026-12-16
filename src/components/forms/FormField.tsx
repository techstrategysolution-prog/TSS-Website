import type { ReactNode } from "react";

/** Shared input styling: 44px minimum height, Ink focus ring, error state. */
export const inputStyles =
  "mt-1 block min-h-[44px] w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-ink placeholder:text-slate/70 focus:outline-none focus:ring-2 focus:ring-ink aria-invalid:border-destructive aria-invalid:ring-destructive/30";

type FieldControl = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

type FormFieldProps = {
  id: string;
  label: string;
  errors?: string[];
  required?: boolean;
  hint?: string;
  children: (control: FieldControl) => ReactNode;
};

/**
 * Label + control + hint/error wiring. Errors are announced via role="alert"
 * and connected with aria-describedby; the control gets aria-invalid.
 */
export function FormField({
  id,
  label,
  errors,
  required = true,
  hint,
  children,
}: FormFieldProps) {
  const hasError = !!errors?.length;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint ? hintId : null, hasError ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="text-ink block text-sm font-semibold">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>
        ) : (
          <span className="text-slate font-normal"> (optional)</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-slate mt-1 text-xs">
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-invalid": hasError,
        "aria-describedby": describedBy,
      })}
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="text-destructive mt-1 text-sm font-medium"
        >
          {errors![0]}
        </p>
      )}
    </div>
  );
}

/** Server-returned error banner shown above the form. */
export function FormErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm font-medium"
    >
      {message}
    </div>
  );
}
