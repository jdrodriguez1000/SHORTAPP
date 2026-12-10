"use client";

import type { FormEvent } from "react";
import { TextField } from "@/ui/TextField";
import { texts } from "@/ui/texts";

export function LoginScreen() {
  // Todavía no se envía nada (llega en P-4): solo se evita que el navegador recargue la página.
  function handleRequestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <>
      <div className="intro">
        <h1 className="title">{texts.login.heading}</h1>
        <p className="lead" data-testid="login-lead">
          {texts.login.lead}
        </p>
      </div>
      <form className="card" data-testid="request-code-form" noValidate onSubmit={handleRequestCode}>
        {/* type="text" (el de TextField) y no "email": Chrome transforma los dominios con tilde (F-003 §5.1). */}
        <TextField
          id="email"
          testIdPrefix="email"
          label={texts.login.emailLabel}
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          autoFocus
        />
        <div className="actions">
          <button className="btn btn-primary btn-block-mobile" type="submit" data-testid="request-code-button">
            {texts.login.submit}
          </button>
        </div>
      </form>
    </>
  );
}
