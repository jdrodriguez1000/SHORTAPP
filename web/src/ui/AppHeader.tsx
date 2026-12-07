type AppHeaderProps = {
  section?: string;
};

export function AppHeader({ section }: AppHeaderProps) {
  return (
    <header className="app-header">
      <span className="brand" data-testid="app-brand">
        ShortApp
      </span>
      {section && (
        <span className="header-meta" data-testid="app-section">
          {section}
        </span>
      )}
    </header>
  );
}
