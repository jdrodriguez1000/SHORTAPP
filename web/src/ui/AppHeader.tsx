import { texts } from "./texts";

type AppHeaderProps = {
  section?: string;
};

export function AppHeader({ section }: AppHeaderProps) {
  return (
    <header className="app-header">
      <span className="brand" data-testid="app-brand">
        {texts.brand}
      </span>
      {section && (
        <span className="header-meta" data-testid="app-section">
          {section}
        </span>
      )}
    </header>
  );
}
