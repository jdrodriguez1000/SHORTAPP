const BOGOTA_DATE = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Bogota",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** La fecha como DD/MM/AAAA en el calendario de Bogotá, sin importar la zona de la máquina. */
export function formatDate(instant: Date): string {
  const part = (type: string) => BOGOTA_DATE.formatToParts(instant).find((p) => p.type === type)?.value;
  return `${part("day")}/${part("month")}/${part("year")}`;
}
