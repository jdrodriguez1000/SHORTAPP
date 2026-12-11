import type { Metadata } from "next";
import { AppHeader } from "@/ui/AppHeader";
import { LoginScreen } from "@/ui/LoginScreen";
import { texts } from "@/ui/texts";

export const metadata: Metadata = {
  title: texts.login.tabTitle,
};

export default function LoginPage() {
  return (
    <>
      <AppHeader />
      <main className="app-main app-main-narrow">
        <LoginScreen />
      </main>
    </>
  );
}
