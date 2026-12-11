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

function MailIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2" y="4.5" width="16" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m2.8 5.5 7.2 5.6 7.2-5.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

const ICONS = { warning: WarningIcon, danger: ErrorIcon, info: MailIcon };

type AlertProps = {
  tone: keyof typeof ICONS;
  testId: string;
  children: ReactNode;
};

// Alert: aviso en la pantalla. "danger" interrumpe al lector de pantalla (role="alert");
// "warning" e "info" se anuncian sin interrumpir (role="status").
export function Alert({ tone, testId, children }: AlertProps) {
  const Icon = ICONS[tone];
  return (
    <div className={`alert alert-${tone}`} role={tone === "danger" ? "alert" : "status"} data-testid={testId}>
      <Icon />
      <p>{children}</p>
    </div>
  );
}
