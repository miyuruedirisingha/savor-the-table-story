import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string | undefined;
  required?: boolean;
  className?: string | undefined;
  children: ReactNode;
}

/** Label + control + inline error. The control should set aria-describedby={`${id}-error`}. */
export function FormField({ id, label, error, required, className, children }: FormFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground"
      >
        {label}
        {required && (
          <span className="ml-1 text-primary" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      <p
        id={`${id}-error`}
        role={error ? "alert" : undefined}
        className="mt-1.5 min-h-5 text-xs text-destructive"
      >
        {error}
      </p>
    </div>
  );
}
