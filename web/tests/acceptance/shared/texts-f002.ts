// Textos exactos de F-002 (plan VS-001 §6.2), compartidos por las pruebas de integración y las E2E de
// "Abrir la dirección corta" (VS-001, lote 7, paso P-9).
// Caracteres especiales por su código (la herramienta de edición convierte los escapes "\u" en el carácter real):
// MIDDLE_DOT = U+00B7 (punto medio, plan §6), O_ACUTE = U+00F3, E_ACUTE = U+00E9, U_ACUTE = U+00FA.
const MIDDLE_DOT = String.fromCharCode(0x00b7);
const O_ACUTE = String.fromCharCode(0x00f3);
const E_ACUTE = String.fromCharCode(0x00e9);
const U_ACUTE = String.fromCharCode(0x00fa);

export type MessagePageTexts = { title: string; heading: string; text: string };

/** Página "Enlace no encontrado" (CA-17, C-007; plan §6.2). */
export const NOT_FOUND_PAGE: MessagePageTexts = {
  title: `Enlace no encontrado ${MIDDLE_DOT} ShortApp`,
  heading: "Enlace no encontrado",
  text: `La direcci${O_ACUTE}n corta que abri${O_ACUTE} no existe. Revise que est${E_ACUTE} completa y escrita igual, con las mismas may${U_ACUTE}sculas y min${U_ACUTE}sculas.`,
};

/** Página "No se pudo abrir el enlace" (F-002 estado 3; plan §6.2). */
export const OPEN_FAILED_PAGE: MessagePageTexts = {
  title: `No se pudo abrir el enlace ${MIDDLE_DOT} ShortApp`,
  heading: "No se pudo abrir el enlace",
  text: `Hubo un problema temporal. Int${E_ACUTE}ntelo de nuevo en unos minutos.`,
};

/** Marca de AppHeader (plan §6.2). */
export const BRAND = "ShortApp";

/** Código conocido de los enlaces que preparan las pruebas (plan §3 P-9: createLinkHandler con generateCode). */
export const KNOWN_CODE = "aB3xY9";

/** Encabezados exactos de las páginas de F-002 (plan §5.4). */
export const HTML_CONTENT_TYPE = "text/html; charset=utf-8";
export const NO_STORE = "no-store";
