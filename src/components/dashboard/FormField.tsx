import type { ReactNode } from "react";

// Shared look for single-line inputs and textareas in item forms
export const INPUT_CLASS =
  "w-full bg-transparent text-sm outline-none border border-border rounded-md px-3 py-2 focus:border-primary";

interface FormFieldProps {
  label: ReactNode;
  required?: boolean;
  // Sits on the same row as the label, so it never narrows the field below
  action?: ReactNode;
  children?: ReactNode;
}

export default function FormField({ label, required, action, children }: FormFieldProps) {
  const labelEl = (
    <span className="block text-xs font-medium text-muted-foreground">
      {label}
      {required && (
        <>
          {" "}
          <span className="text-destructive">*</span>
        </>
      )}
    </span>
  );

  return (
    <div className="space-y-1.5">
      {action ? (
        <div className="flex h-6 items-center justify-between">
          {labelEl}
          {action}
        </div>
      ) : (
        labelEl
      )}
      {children}
    </div>
  );
}
