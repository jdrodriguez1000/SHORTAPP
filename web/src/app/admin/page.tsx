import { AppHeader } from "@/ui/AppHeader";
import { texts } from "@/ui/texts";

export default function AdminPage() {
  return (
    <>
      <AppHeader section={texts.admin.section} />
      <main className="app-main">
        <div className="intro">
          <h1 className="title">{texts.admin.heading}</h1>
          <p className="lead" data-testid="page-lead">
            {texts.admin.lead}
          </p>
        </div>
      </main>
    </>
  );
}
