import type { Metadata } from "next";
import { AppHeader } from "@/ui/AppHeader";
import { ShortenForm } from "@/ui/ShortenForm";
import { texts } from "@/ui/texts";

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
        <ShortenForm />
      </main>
    </>
  );
}
