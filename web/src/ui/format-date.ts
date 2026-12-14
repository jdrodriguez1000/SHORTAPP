const BOGOTA_DATE = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Bogota",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** La fecha como DD/MM/AAAA en el calendario de Bogotá, sin importar la zona de la máquina. */
export function formatDate(instant: Date): string {
  const parts = Object.fromEntries(BOGOTA_DATE.formatToParts(instant).map((p) => [p.type, p.value]));
  return `${parts.day}/${parts.month}/${parts.year}`;
}
