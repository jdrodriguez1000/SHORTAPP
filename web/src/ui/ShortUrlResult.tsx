"use client";

import { useState } from "react";
import { texts } from "@/ui/texts";

function CheckIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="m6 10.2 2.7 2.7L14 7.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type ShortUrlResultProps = {
  shortUrl: string;
  description: string;
};

// ShortUrlResult: muestra el enlace recién creado y permite copiar la dirección corta.
export function ShortUrlResult({ shortUrl, description }: ShortUrlResultProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
    } catch {
      // Si el navegador bloquea el portapapeles, en esta slice no se muestra nada (F-001 §5.2).
    }
  }

  return (
    <section className="card" aria-labelledby="result-title" data-testid="short-url-result">
      <h2 className="result-title" id="result-title">
        <CheckIcon />
        {texts.shortUrlResult.heading}
      </h2>
      <div className="result-block">
        <p className="result-label">{texts.shortUrlResult.shortUrlLabel}</p>
        <div className="result-row">
          <span className="short-url" id="short-url" data-testid="short-url">
            {shortUrl}
          </span>
          {/* autoFocus: al aparecer el resultado, el foco va a Copiar (F-001 §5.2, estado 12). */}
          <button
            className="btn btn-primary btn-block-mobile"
            type="button"
            data-testid="copy-button"
            aria-describedby="short-url"
            autoFocus
            onClick={handleCopy}
          >
            {texts.shortUrlResult.copy}
          </button>
        </div>
        <p className="copy-status" role="status" data-testid="copy-status">
          {copied && (
            <>
              <CheckIcon />
              <span>{texts.shortUrlResult.copied}</span>
            </>
          )}
        </p>
      </div>
      <div className="result-block">
        <p className="result-label">{texts.shortUrlResult.descriptionLabel}</p>
        <p className="result-desc" data-testid="saved-description">
          {description}
        </p>
      </div>
    </section>
  );
}
