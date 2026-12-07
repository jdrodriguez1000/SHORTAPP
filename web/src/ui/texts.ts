// Único archivo de textos de la app (plan VS-001 §6). Se copian letra por letra:
// "·" es el punto medio (U+00B7), con un espacio normal a cada lado.

export const texts = {
  brand: "ShortApp",
  admin: {
    tabTitle: "Acortar un enlace · ShortApp",
    section: "Panel",
    heading: "Acortar un enlace",
    lead: "Escriba la dirección larga y una descripción. ShortApp le entrega una dirección corta para copiar y compartir.",
  },
  shortenForm: {
    longUrlLabel: "Dirección larga",
    longUrlHelp: "Debe empezar por http:// o https://",
    descriptionLabel: "Descripción",
    descriptionHelp: "Obligatoria, hasta 150 caracteres",
    submit: "Acortar",
  },
  accessDenied: {
    title: "Acceso restringido · ShortApp",
    heading: "Acceso restringido",
    text: "Para entrar al panel se necesitan el usuario y la clave. Recargue la página para volver a intentarlo.",
  },
};
