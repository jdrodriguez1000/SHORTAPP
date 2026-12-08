"use client";

import { useRef, useState, type FormEvent, type InputHTMLAttributes, type KeyboardEvent, type Ref } from "react";
import { Alert, ErrorIcon } from "@/ui/Alert";
import { ShortUrlResult } from "@/ui/ShortUrlResult";
import { texts } from "@/ui/texts";

type TextFieldProps = {
  id: string;
  testIdPrefix: string;
  label: string;
  help: string;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
} & InputHTMLAttributes<HTMLInputElement>;

// TextField: etiqueta visible arriba, campo, ayuda y, si lo hay, el error (design-system, componente TextField).
function TextField({ id, testIdPrefix, label, help, error, inputRef, ...inputProps }: TextFieldProps) {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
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
        aria-describedby={error ? `${helpId} ${errorId}` : helpId}
        {...inputProps}
      />
      <p className="field-help" id={helpId} data-testid={`${testIdPrefix}-help`}>
        {help}
      </p>
      {error && (
        <p className="field-error" id={errorId} data-testid={`${testIdPrefix}-error`}>
          <ErrorIcon />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

type LinkInput = { longUrl: string; description: string };
type CreatedLink = { shortUrl: string; description: string };
type FieldErrors = { longUrl?: "INVALID_FORMAT" | "TOO_LONG"; description?: "REQUIRED" | "TOO_LONG" };
type SubmitOutcome =
  | { kind: "created"; link: CreatedLink }
  | { kind: "invalid"; fields: FieldErrors }
  | { kind: "duplicate" }
  | { kind: "failed" };

// Envía el enlace al servidor (POST /api/links, plan §5.4) y resume la respuesta en cuatro casos.
async function postLink(input: LinkInput): Promise<SubmitOutcome> {
  try {
    const response = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await response.json();
    if (response.status === 201) return { kind: "created", link: body };
    if (response.status === 400 && body.error === "VALIDATION_FAILED") return { kind: "invalid", fields: body.fields };
    if (response.status === 409) return { kind: "duplicate" };
    return { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

export function ShortenForm() {
  const longUrlRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [longUrl, setLongUrl] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [created, setCreated] = useState<CreatedLink | null>(null);

  // Enter en "Dirección larga" no envía: pasa el foco a "Descripción" (F-001 §5.6).
  function handleLongUrlKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      descriptionRef.current?.focus();
    }
  }

  // Comportamiento del envío: plan §5.5, puntos 1 a 5.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setFieldErrors({});
    setGeneralError(false);
    setDuplicate(false);
    setCreated(null);

    const outcome = await postLink({ longUrl, description });
    setSending(false);
    if (outcome.kind === "created") {
      setLongUrl("");
      setDescription("");
      setCreated(outcome.link);
    } else if (outcome.kind === "invalid") {
      setFieldErrors(outcome.fields);
      (outcome.fields.longUrl ? longUrlRef : descriptionRef).current?.focus();
    } else if (outcome.kind === "duplicate") {
      setDuplicate(true);
      longUrlRef.current?.focus();
    } else {
      setGeneralError(true);
      buttonRef.current?.focus();
    }
  }

  const errors = texts.shortenForm.errors;
  return (
    <>
      <form className="card" data-testid="shorten-form" noValidate onSubmit={handleSubmit}>
        <TextField
          id="longUrl"
          testIdPrefix="long-url"
          label={texts.shortenForm.longUrlLabel}
          help={texts.shortenForm.longUrlHelp}
          error={fieldErrors.longUrl && errors.longUrl[fieldErrors.longUrl]}
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          autoFocus
          value={longUrl}
          onChange={(event) => setLongUrl(event.target.value)}
          onKeyDown={handleLongUrlKeyDown}
          inputRef={longUrlRef}
        />
        <TextField
          id="description"
          testIdPrefix="description"
          label={texts.shortenForm.descriptionLabel}
          help={texts.shortenForm.descriptionHelp}
          error={fieldErrors.description && errors.description[fieldErrors.description]}
          enterKeyHint="go"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          inputRef={descriptionRef}
        />
        <div className="actions">
          {/* Mientras envía no usa "disabled", para que el foco se quede en el botón (plan §5.5). */}
          <button
            ref={buttonRef}
            className="btn btn-primary btn-block-mobile"
            type="submit"
            data-testid="shorten-button"
            aria-busy={sending || undefined}
            aria-disabled={sending || undefined}
          >
            {sending && <span className="spinner" aria-hidden="true" />}
            {sending ? texts.shortenForm.sending : texts.shortenForm.submit}
          </button>
        </div>
      </form>
      {duplicate && (
        <Alert tone="warning" testId="duplicate-alert">
          <strong>{texts.shortenForm.duplicateStrong}</strong> {texts.shortenForm.duplicateRest}
        </Alert>
      )}
      {generalError && (
        <Alert tone="danger" testId="general-error-alert">
          {texts.shortenForm.generalError}
        </Alert>
      )}
      {created && <ShortUrlResult shortUrl={created.shortUrl} description={created.description} />}
    </>
  );
}
