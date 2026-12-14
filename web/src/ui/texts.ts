// Único archivo de textos de la app (plan VS-001 §6). Se copian letra por letra:
// "·" es el punto medio (U+00B7), con un espacio normal a cada lado; "…" es un solo carácter (U+2026).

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
    sending: "Acortando…",
    errors: {
      longUrl: {
        INVALID_FORMAT:
          "La dirección larga no es válida. Debe empezar por http:// o https://, tener un dominio como ejemplo.com y no tener espacios.",
        TOO_LONG: "La dirección larga es demasiado larga. El máximo es 2048 caracteres.",
      },
      description: {
        REQUIRED: "La descripción es obligatoria.",
        TOO_LONG: "La descripción es demasiado larga. El máximo es 150 caracteres.",
      },
    },
    // Aviso de repetida (CA-9): la primera frase va en negrita.
    duplicateStrong: "Esta dirección larga ya está guardada.",
    duplicateRest: "No se creó un enlace nuevo.",
    generalError: "No se pudo crear el enlace. Revise su conexión e inténtelo de nuevo.",
  },
  login: {
    tabTitle: "Entrar al panel · ShortApp",
    heading: "Entrar al panel",
    lead: "Escriba su correo y le enviaremos un código de acceso.",
    emailLabel: "Correo",
    submit: "Enviar código",
    sending: "Enviando…",
    invalidEmail: "El correo no es válido. Escríbalo completo, como nombre@gmail.com, sin espacios ni tildes.",
    codeRequested:
      "Si el correo está autorizado, le llegará un código de 6 números. Si no lo ve en la bandeja de entrada, revise Spam y Promociones.",
    // Avisos del límite de envíos, con la clave del código de error de la respuesta.
    limits: {
      CODE_REQUEST_TOO_SOON: "Ya se pidió un código hace menos de un minuto. Espere un momento antes de pedir otro.",
      HOURLY_CODE_LIMIT: "Se pidieron demasiados códigos en la última hora. Inténtelo de nuevo dentro de una hora.",
      DAILY_CODE_LIMIT: "Se alcanzó el máximo de 20 códigos por día. Podrá pedir otro desde las 19:00, hora de Colombia.",
    },
    requestError: "No se pudo enviar el código. Revise su conexión e inténtelo de nuevo en unos minutos.",
    changeEmail: "Cambiar correo",
    codeLabel: "Código de acceso",
    codeHelp: "Los 6 números que le llegaron al correo",
    signIn: "Entrar",
    signingIn: "Entrando…",
    // Errores del campo del código, con la clave del código de error de la respuesta.
    codeErrors: {
      INVALID_CODE:
        "El código no es válido o ya venció. Revise el último correo que recibió. Para pedir otro, use Cambiar correo.",
      INVALID_CODE_FORMAT: "El código debe tener 6 números, sin letras ni espacios.",
    },
    locked: "Hubo demasiados intentos con códigos equivocados. Espere 15 minutos e inténtelo de nuevo.",
    verifyError: "No se pudo comprobar el código. Revise su conexión e inténtelo de nuevo.",
  },
  accessCodeEmail: {
    subject: "Su código de acceso a ShortApp",
    intro: "Su código de acceso a ShortApp es:",
    closing: "Vence en 10 minutos y sirve una sola vez. Si usted no lo pidió, ignore este correo.",
  },
  shortUrlResult: {
    heading: "Enlace creado",
    shortUrlLabel: "Dirección corta",
    copy: "Copiar",
    copied: "Dirección corta copiada.",
    descriptionLabel: "Descripción",
  },
  linkList: {
    title: "Mis enlaces",
    position: (page: number, pageCount: number) => `Página ${page} de ${pageCount}`,
    createdOn: (date: string) => `Creado el ${date}`,
    loading: "Cargando…",
    empty: "No hay enlaces para mostrar. Los que acorte aparecerán aquí.",
    loadFailed: "No se pudieron cargar los enlaces. Recargue la página para volver a intentarlo.",
  },
  linkNotFound: {
    title: "Enlace no encontrado · ShortApp",
    heading: "Enlace no encontrado",
    text: "La dirección corta que abrió no existe. Revise que esté completa y escrita igual, con las mismas mayúsculas y minúsculas.",
  },
  openFailed: {
    title: "No se pudo abrir el enlace · ShortApp",
    heading: "No se pudo abrir el enlace",
    text: "Hubo un problema temporal. Inténtelo de nuevo en unos minutos.",
  },
};
