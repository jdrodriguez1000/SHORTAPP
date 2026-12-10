"use client";

import { useRef, useState, type FormEvent } from "react";
import { Alert } from "@/ui/Alert";
import { TextField } from "@/ui/TextField";
import { texts } from "@/ui/texts";

type RequestOutcome = "requested" | "invalidEmail" | "failed";

// Pide el código (POST /api/login/code, plan §5.4) y resume la respuesta en tres casos.
async function postCodeRequest(email: string): Promise<RequestOutcome> {
  try {
    const response = await fetch("/api/login/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    // El cuerpo se lee siempre, también con 200: si no, el navegador no da la respuesta por terminada.
    const body = await response.json();
    if (response.status === 200) return "requested";
    return response.status === 400 && body.error === "INVALID_EMAIL" ? "invalidEmail" : "failed";
  } catch {
    return "failed";
  }
}

// Paso 1: el formulario del correo y sus mensajes.
function RequestCodeForm({ onRequested }: { onRequested: () => void }) {
  const emailRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | RequestOutcome>("idle");
  const sending = status === "sending";

  // Comportamiento del envío: plan §5.10, puntos 1 a 4.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus("sending");

    const outcome = await postCodeRequest(emailRef.current?.value ?? "");
    setStatus(outcome);
    if (outcome === "requested") onRequested();
    else (outcome === "invalidEmail" ? emailRef : buttonRef).current?.focus();
  }

  return (
    <>
      <form className="card" data-testid="request-code-form" noValidate onSubmit={handleSubmit}>
        {/* type="text" (el de TextField) y no "email": Chrome transforma los dominios con tilde (F-003 §5.1). */}
        <TextField
          id="email"
          testIdPrefix="email"
          label={texts.login.emailLabel}
          error={status === "invalidEmail" ? texts.login.invalidEmail : undefined}
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          autoFocus
          inputRef={emailRef}
        />
        <div className="actions">
          {/* Mientras envía no usa "disabled", para que el foco se quede en el botón (plan §5.9). */}
          <button
            ref={buttonRef}
            className="btn btn-primary btn-block-mobile"
            type="submit"
            data-testid="request-code-button"
            aria-busy={sending || undefined}
            aria-disabled={sending || undefined}
          >
            {sending && <span className="spinner" aria-hidden="true" />}
            {sending ? texts.login.sending : texts.login.submit}
          </button>
        </div>
      </form>
      {status === "failed" && (
        <Alert tone="danger" testId="request-error-alert">
          {texts.login.requestError}
        </Alert>
      )}
    </>
  );
}

export function LoginScreen() {
  const [codeRequested, setCodeRequested] = useState(false);

  return (
    <>
      <div className="intro">
        <h1 className="title">{texts.login.heading}</h1>
        {!codeRequested && (
          <p className="lead" data-testid="login-lead">
            {texts.login.lead}
          </p>
        )}
      </div>
      {codeRequested ? (
        <Alert tone="info" testId="code-requested-alert">
          {texts.login.codeRequested}
        </Alert>
      ) : (
        <RequestCodeForm onRequested={() => setCodeRequested(true)} />
      )}
    </>
  );
}
