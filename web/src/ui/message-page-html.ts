import { texts } from "./texts";

/** Página de un solo mensaje (MessagePage del sistema de diseño). */
export type MessagePage = {
  title: string;
  heading: string;
  text: string;
};

/**
 * Arma el HTML completo de una página de un solo mensaje, para las respuestas que da
 * el servidor sin pasar por React (por ejemplo "Acceso restringido").
 */
export function renderMessagePageHtml(page: MessagePage): string {
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title}</title>
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<header class="app-header"><span class="brand" data-testid="app-brand">${texts.brand}</span></header>
<main class="message-page">
<h1 class="title">${page.heading}</h1>
<p class="lead" data-testid="message-text">${page.text}</p>
</main>
</body>
</html>
`;
}
