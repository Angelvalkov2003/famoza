"use client";

/** Submit button that asks for confirmation first (for deletes). */
export function ConfirmSubmit({
  message,
  label,
  className,
  disabled,
  children,
}: {
  message: string;
  label: string;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      className={className}
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
