"use client";

import { useEffect, useRef, useState, type FormEvent, type Ref } from "react";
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

type CodeError = keyof typeof texts.login.codeErrors;
type VerifyRejection = CodeError | "locked" | "failed";

function isCodeError(value: string): value is CodeError {
  return Object.hasOwn(texts.login.codeErrors, value);
}

// Envía el código (POST /api/login/verify, plan §5.4) y resume la respuesta en un caso.
async function postCodeVerification(code: string): Promise<"signedIn" | VerifyRejection> {
  try {
    const response = await fetch("/api/login/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const body = await response.json();
    if (response.status === 200) return "signedIn";
    if (response.status === 429 && body.error === "LOGIN_LOCKED") return "locked";
    return response.status === 400 && isCodeError(body.error) ? body.error : "failed";
  } catch {
    return "failed";
  }
}

type SubmitButtonProps = {
  sending: boolean;
  label: string;
  sendingLabel: string;
  testId: string;
  buttonRef: Ref<HTMLButtonElement>;
};

// El botón de los dos pasos. Mientras envía muestra la rueda y no usa "disabled",
// para que el foco se quede en el botón (plan §5.9).
function SubmitButton({ sending, label, sendingLabel, testId, buttonRef }: SubmitButtonProps) {
  return (
    <div className="actions">
      <button
        ref={buttonRef}
        className="btn btn-primary btn-block-mobile"
        type="submit"
        data-testid={testId}
        aria-busy={sending || undefined}
        aria-disabled={sending || undefined}
      >
        {sending && <span className="spinner" aria-hidden="true" />}
        {sending ? sendingLabel : label}
      </button>
    </div>
  );
}

// typed: lo que escribió el usuario (vuelve a "Correo" con "Cambiar correo").
// sentTo: el correo de la respuesta 200; solo existe en el paso 2.
type LoginEmail = { typed: string; sentTo?: string };

type RequestCodeFormProps = {
  initialEmail: string;
  onRequested: (email: LoginEmail) => void;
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
    if (typeof outcome !== "string") return onRequested({ typed, sentTo: outcome.sentTo });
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
        <SubmitButton
          sending={sending}
          label={texts.login.submit}
          sendingLabel={texts.login.sending}
          testId="request-code-button"
          buttonRef={buttonRef}
        />
      </form>
      <RequestMessage status={status} />
    </>
  );
}

// Paso 2: el correo escrito y el formulario del código.
function VerifyCodeForm({ sentTo, onChangeEmail }: { sentTo: string; onChangeEmail: () => void }) {
  const codeRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | VerifyRejection>("idle");
  const sending = status === "sending";

  // Comportamiento del envío: plan §5.10, punto 6.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus("sending");

    const outcome = await postCodeVerification(codeRef.current?.value ?? "");
    // Página nueva, no navegación de React: el botón sigue en "Entrando…" hasta que cambia.
    if (outcome === "signedIn") return window.location.assign("/admin");
    setStatus(outcome);
    (isCodeError(outcome) ? codeRef : buttonRef).current?.focus();
  }

  return (
    <>
      <form className="card" data-testid="verify-code-form" noValidate onSubmit={handleSubmit}>
        <SentToEmail email={sentTo} busy={sending} onChangeEmail={onChangeEmail} />
        <TextField
          id="accessCode"
          testIdPrefix="access-code"
          label={texts.login.codeLabel}
          help={texts.login.codeHelp}
          error={isCodeError(status) ? texts.login.codeErrors[status] : undefined}
          inputMode="numeric"
          autoComplete="one-time-code"
          spellCheck={false}
          enterKeyHint="go"
          autoFocus
          inputRef={codeRef}
        />
        <SubmitButton
          sending={sending}
          label={texts.login.signIn}
          sendingLabel={texts.login.signingIn}
          testId="sign-in-button"
          buttonRef={buttonRef}
        />
      </form>
      {/* El bloqueo es un aviso, no un error del campo: el código escrito puede ser el bueno (F-004 §5.2). */}
      {status === "locked" && (
        <Alert tone="warning" testId="login-locked-alert">
          {texts.login.locked}
        </Alert>
      )}
      {status === "failed" && (
        <Alert tone="danger" testId="verify-error-alert">
          {texts.login.verifyError}
        </Alert>
      )}
    </>
  );
}

export function LoginScreen() {
  const [email, setEmail] = useState<LoginEmail>({ typed: "" });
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
        <RequestCodeForm initialEmail={typed} onRequested={setEmail} />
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
