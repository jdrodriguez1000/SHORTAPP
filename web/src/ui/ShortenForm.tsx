"use client";

import { useRef, type FormEvent, type InputHTMLAttributes, type KeyboardEvent, type Ref } from "react";
import { texts } from "@/ui/texts";

type TextFieldProps = {
  id: string;
  testIdPrefix: string;
  label: string;
  help: string;
  inputRef?: Ref<HTMLInputElement>;
} & InputHTMLAttributes<HTMLInputElement>;

// TextField: etiqueta visible arriba, campo y ayuda abajo (design-system, componente TextField).
function TextField({ id, testIdPrefix, label, help, inputRef, ...inputProps }: TextFieldProps) {
  const helpId = `${id}-help`;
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
        aria-describedby={helpId}
        {...inputProps}
      />
      <p className="field-help" id={helpId} data-testid={`${testIdPrefix}-help`}>
        {help}
      </p>
    </div>
  );
}

export function ShortenForm() {
  const descriptionRef = useRef<HTMLInputElement>(null);

  // Enter en "Dirección larga" no envía: pasa el foco a "Descripción" (F-001 §5.6).
  function handleLongUrlKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      descriptionRef.current?.focus();
    }
  }

  // En P-4 el envío no hace nada; llega en P-7.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form className="card" data-testid="shorten-form" noValidate onSubmit={handleSubmit}>
      <TextField
        id="longUrl"
        testIdPrefix="long-url"
        label={texts.shortenForm.longUrlLabel}
        help={texts.shortenForm.longUrlHelp}
        inputMode="url"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="next"
        autoFocus
        onKeyDown={handleLongUrlKeyDown}
      />
      <TextField
        id="description"
        testIdPrefix="description"
        label={texts.shortenForm.descriptionLabel}
        help={texts.shortenForm.descriptionHelp}
        enterKeyHint="go"
        inputRef={descriptionRef}
      />
      <div className="actions">
        <button className="btn btn-primary btn-block-mobile" type="submit" data-testid="shorten-button">
          {texts.shortenForm.submit}
        </button>
      </div>
    </form>
  );
}
