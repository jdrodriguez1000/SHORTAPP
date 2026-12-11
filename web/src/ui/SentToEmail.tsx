import { texts } from "@/ui/texts";

type SentToEmailProps = {
  email: string;
  onChangeEmail: () => void;
};

// SentToEmail: el correo al que se pidió el código y el botón para corregirlo (F-004 §5.1).
export function SentToEmail({ email, onChangeEmail }: SentToEmailProps) {
  return (
    <div className="sent-to" data-testid="sent-to-email">
      <p className="sent-to-label">{texts.login.emailLabel}</p>
      <div className="sent-to-row">
        <p className="sent-to-value" data-testid="sent-to-email-value">
          {email}
        </p>
        <button className="btn btn-link" type="button" data-testid="change-email-button" onClick={onChangeEmail}>
          {texts.login.changeEmail}
        </button>
      </div>
    </div>
  );
}
