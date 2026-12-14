import { Alert } from "@/ui/Alert";
import { formatDate } from "@/ui/format-date";
import { texts } from "@/ui/texts";

export type LinkItem = { shortCode: string; shortUrl: string; longUrl: string; description: string; createdAt: string };
export type ListState =
  | { kind: "loading" }
  | { kind: "failed" }
  | { kind: "loaded"; links: LinkItem[]; page: number; pageCount: number };

const TITLE_ID = "link-list-heading";
const POSITION_ID = "link-list-position";

function LinkRow({ link }: { link: LinkItem }) {
  return (
    <li className="link-row" data-testid="link-row">
      <h3 className="link-description" data-testid="link-description">
        {link.description}
      </h3>
      <p className="link-short-url" id={`short-url-${link.shortCode}`} data-testid="link-short-url">
        {link.shortUrl}
      </p>
      <p className="link-long-url" data-testid="link-long-url">
        {link.longUrl}
      </p>
      <div className="link-foot">
        <p className="link-date" data-testid="link-created-on">
          {texts.linkList.createdOn(formatDate(new Date(link.createdAt)))}
        </p>
      </div>
    </li>
  );
}

// Un mensaje dentro de la misma tarjeta: lo usan "Cargando…" y el vacío.
function MessageCard({ testId, children }: { testId: string; children: string }) {
  return (
    <div className="card">
      <p className="link-list-empty" data-testid={testId}>
        {children}
      </p>
    </div>
  );
}

function ListBody({ state }: { state: ListState }) {
  if (state.kind === "loading") return <MessageCard testId="link-list-loading">{texts.linkList.loading}</MessageCard>;
  if (state.kind === "failed") {
    return (
      <Alert tone="danger" testId="link-list-error-alert">
        {texts.linkList.loadFailed}
      </Alert>
    );
  }
  if (state.links.length === 0) return <MessageCard testId="link-list-empty">{texts.linkList.empty}</MessageCard>;
  return (
    <ul className="card link-list" aria-labelledby={TITLE_ID} data-testid="link-list">
      {state.links.map((link) => (
        <LinkRow key={link.shortCode} link={link} />
      ))}
    </ul>
  );
}

// "Mis enlaces": el título, la posición ("Página 1 de 3") y el estado que toque (plan VS-003 §5.5).
export function LinkList({ state }: { state: ListState }) {
  const hasLinks = state.kind === "loaded" && state.links.length > 0;
  return (
    <section className="link-section" aria-labelledby={TITLE_ID} data-testid="link-list-section">
      <div className="link-list-head">
        <h2
          className="section-title"
          id={TITLE_ID}
          tabIndex={-1}
          aria-describedby={hasLinks ? POSITION_ID : undefined}
          data-testid="link-list-title"
        >
          {texts.linkList.title}
        </h2>
        {hasLinks && (
          <p className="page-position" id={POSITION_ID} data-testid="page-position">
            {texts.linkList.position(state.page, state.pageCount)}
          </p>
        )}
      </div>
      <ListBody state={state} />
    </section>
  );
}
