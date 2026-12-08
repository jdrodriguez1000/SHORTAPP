import type { ReactNode } from "react";

// Iconos del sistema de diseño: decorativos, el lector de pantalla no los lee (aria-hidden).
export function ErrorIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 5.5v5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="14.2" r="1.2" fill="currentColor" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 2.5 18.5 17h-17z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 7.5v4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="14.4" r="1.1" fill="currentColor" />
    </svg>
  );
}

type AlertProps = {
  tone: "warning" | "danger";
  testId: string;
  children: ReactNode;
};

// Alert: aviso bajo el formulario. "danger" interrumpe al lector de pantalla (role="alert");
// "warning" se anuncia sin interrumpir (role="status").
export function Alert({ tone, testId, children }: AlertProps) {
  const isDanger = tone === "danger";
  return (
    <div className={`alert alert-${tone}`} role={isDanger ? "alert" : "status"} data-testid={testId}>
      {isDanger ? <ErrorIcon /> : <WarningIcon />}
      <p>{children}</p>
    </div>
  );
}
