import type { Metadata } from "next";
import { texts } from "@/ui/texts";

export const metadata: Metadata = {
  title: texts.brand,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO">
      <body>
        <link rel="stylesheet" href="/styles.css" precedence="default" />
        {children}
      </body>
    </html>
  );
}
