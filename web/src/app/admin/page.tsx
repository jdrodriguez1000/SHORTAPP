import type { Metadata } from "next";
import { AppHeader } from "@/ui/AppHeader";
import { AdminPanel } from "@/ui/AdminPanel";
import { texts } from "@/ui/texts";

// Siempre dinámica: la respuesta lleva no-store y el navegador no la guarda (plan VS-003 §5.2, CA-62).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: texts.admin.tabTitle,
};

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
        <AdminPanel />
      </main>
    </>
  );
}
