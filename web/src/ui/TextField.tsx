import type { InputHTMLAttributes, Ref } from "react";
import { ErrorIcon } from "@/ui/Alert";

type TextFieldProps = {
  id: string;
  testIdPrefix: string;
  label: string;
  help?: string;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
} & InputHTMLAttributes<HTMLInputElement>;

// TextField: etiqueta visible arriba, campo y, si los hay, la ayuda y el error (design-system, componente TextField).
export function TextField({ id, testIdPrefix, label, help, error, inputRef, ...inputProps }: TextFieldProps) {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  // El lector de pantalla solo debe apuntar a textos que están en la página.
  const describedBy = [help && helpId, error && errorId].filter(Boolean).join(" ");
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        ref={inputRef}
        className="input"
        id={id}
        name={id}
        type="text"
        data-testid={`${testIdPrefix}-input`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
      {help && (
        <p className="field-help" id={helpId} data-testid={`${testIdPrefix}-help`}>
          {help}
        </p>
      )}
      {error && (
        <p className="field-error" id={errorId} data-testid={`${testIdPrefix}-error`}>
          <ErrorIcon />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
