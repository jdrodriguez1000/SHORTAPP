"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert } from "@/ui/Alert";
import { SentToEmail } from "@/ui/SentToEmail";
import { TextField } from "@/ui/TextField";
import { texts } from "@/ui/texts";

// El identificador de prueba de cada aviso del límite de envíos (plan §5.9).
const LIMIT_TEST_IDS = {
  CODE_REQUEST_TOO_SOON: "code-wait-alert",
  HOURLY_CODE_LIMIT: "code-hourly-alert",
  DAILY_CODE_LIMIT: "code-daily-alert",
};

type LimitCode = keyof typeof LIMIT_TEST_IDS;
type Rejection = "invalidEmail" | "failed" | LimitCode;
// Con 200, el resultado es el correo que devuelve la respuesta.
type RequestOutcome = { sentTo: string } | Rejection;
type Status = "idle" | "sending" | Rejection;

function isLimit(value: string): value is LimitCode {
  return Object.hasOwn(LIMIT_TEST_IDS, value);
}

// Pide el código (POST /api/login/code, plan §5.4) y resume la respuesta en un caso.
async function postCodeRequest(email: string): Promise<RequestOutcome> {
  try {
    const response = await fetch("/api/login/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    // El cuerpo se lee siempre, también con 200: si no, el navegador no da la respuesta por terminada.
    const body = await response.json();
    if (response.status === 200) return { sentTo: body.email };
    if (response.status === 429 && isLimit(body.error)) return body.error;
    return response.status === 400 && body.error === "INVALID_EMAIL" ? "invalidEmail" : "failed";
  } catch {
    return "failed";
  }
}

// El aviso debajo del formulario: el límite alcanzado o el error general.
function RequestMessage({ status }: { status: Status }) {
  if (isLimit(status)) {
    return (
      <Alert tone="warning" testId={LIMIT_TEST_IDS[status]}>
        {texts.login.limits[status]}
      </Alert>
    );
  }
  if (status !== "failed") return null;
  return (
    <Alert tone="danger" testId="request-error-alert">
      {texts.login.requestError}
    </Alert>
  );
}

type RequestCodeFormProps = {
  initialEmail: string;
  onRequested: (typed: string, sentTo: string) => void;
};

// Paso 1: el formulario del correo y sus mensajes.
function RequestCodeForm({ initialEmail, onRequested }: RequestCodeFormProps) {
  const emailRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const sending = status === "sending";

  // Al volver con "Cambiar correo", el cursor queda al final del correo (plan §5.10, punto 5).
  useEffect(() => {
    const input = emailRef.current;
    input?.setSelectionRange(input.value.length, input.value.length);
  }, []);

  // Comportamiento del envío: plan §5.10, puntos 1 a 4.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus("sending");

    const typed = emailRef.current?.value ?? "";
    const outcome = await postCodeRequest(typed);
    if (typeof outcome !== "string") return onRequested(typed, outcome.sentTo);
    setStatus(outcome);
    (outcome === "invalidEmail" ? emailRef : buttonRef).current?.focus();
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
          defaultValue={initialEmail}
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
      <RequestMessage status={status} />
    </>
  );
}

// Paso 2: el correo escrito y el formulario del código.
function VerifyCodeForm({ sentTo, onChangeEmail }: { sentTo: string; onChangeEmail: () => void }) {
  return (
    // "Entrar" todavía no envía el código: eso llega en P-8.
    <form className="card" data-testid="verify-code-form" noValidate onSubmit={(event) => event.preventDefault()}>
      <SentToEmail email={sentTo} onChangeEmail={onChangeEmail} />
      <TextField
        id="accessCode"
        testIdPrefix="access-code"
        label={texts.login.codeLabel}
        help={texts.login.codeHelp}
        inputMode="numeric"
        autoComplete="one-time-code"
        spellCheck={false}
        enterKeyHint="go"
        autoFocus
      />
      <div className="actions">
        <button className="btn btn-primary btn-block-mobile" type="submit" data-testid="sign-in-button">
          {texts.login.signIn}
        </button>
      </div>
    </form>
  );
}

export function LoginScreen() {
  // typed: lo que escribió el usuario (vuelve a "Correo" con "Cambiar correo").
  // sentTo: el correo de la respuesta 200; solo existe en el paso 2.
  const [email, setEmail] = useState<{ typed: string; sentTo?: string }>({ typed: "" });
  const { typed, sentTo } = email;

  return (
    <>
      <div className="intro">
        <h1 className="title">{texts.login.heading}</h1>
        {sentTo === undefined && (
          <p className="lead" data-testid="login-lead">
            {texts.login.lead}
          </p>
        )}
      </div>
      {sentTo === undefined ? (
        <RequestCodeForm initialEmail={typed} onRequested={(typed, sentTo) => setEmail({ typed, sentTo })} />
      ) : (
        <>
          <Alert tone="info" testId="code-requested-alert">
            {texts.login.codeRequested}
          </Alert>
          <VerifyCodeForm sentTo={sentTo} onChangeEmail={() => setEmail({ typed })} />
        </>
      )}
    </>
  );
}
