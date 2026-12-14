// La fecha de un enlace en hora de Bogotá (VS-003, lote 1, paso P-2): TC-116 (CA-50, C-014).
// Contrato: plan VS-003 §3 P-2 y §5.1: formatDate(instant: Date) devuelve DD/MM/AAAA del calendario de
// America/Bogota (UTC−5 todo el año, sin horario de verano), con día y mes de dos cifras, sin importar la zona de la
// máquina. Fechas fijas escritas en la prueba, nunca "hoy" (L-034): cada valor se compara con el texto exacto.
// Rojo esperado antes del código: el módulo ui/format-date no existe.
import { afterEach, describe, expect, it } from "vitest";
import { formatDate } from "@/ui/format-date";

// TC-116: los 4 casos exactos de la feature.
const TC_116: [string, string][] = [
  ["2027-01-01T04:59:59.000Z", "31/12/2026"],
  ["2027-01-01T05:00:00.000Z", "01/01/2027"],
  ["2028-03-01T03:00:00.000Z", "29/02/2028"],
  ["2027-02-05T12:00:00.000Z", "05/02/2027"],
];

// Más bordes de la regla (catálogo, sección 4): cambio de mes, de año, bisiesto y no bisiesto, milisegundos.
const MORE: [string, string][] = [
  ["2027-01-01T04:59:59.999Z", "31/12/2026"],
  ["2026-12-01T04:59:59.000Z", "30/11/2026"],
  ["2026-12-01T05:00:00.000Z", "01/12/2026"],
  ["2026-01-01T00:00:00.000Z", "31/12/2025"],
  ["2028-02-29T04:59:59.000Z", "28/02/2028"],
  ["2028-02-29T05:00:00.000Z", "29/02/2028"],
  ["2027-03-01T04:59:59.000Z", "28/02/2027"],
  ["2027-03-01T05:00:00.000Z", "01/03/2027"],
  ["2026-12-14T15:00:00.000Z", "14/12/2026"],
  ["2026-07-09T04:59:59.000Z", "08/07/2026"], // mitad de año: sin horario de verano que mueva la frontera
  ["2026-07-09T05:00:00.000Z", "09/07/2026"],
];

describe("formatDate: la fecha de un enlace en hora de Bogotá (plan VS-003 §5.1)", () => {
  for (const [instant, expected] of TC_116) {
    it(`TC-116 — ${instant} se muestra ${expected}`, () => {
      expect(formatDate(new Date(instant))).toBe(expected);
    });
  }

  for (const [instant, expected] of MORE) {
    it(`TC-116 (borde) — ${instant} se muestra ${expected}`, () => {
      expect(formatDate(new Date(instant))).toBe(expected);
    });
  }

  it("TC-116 — el resultado tiene exactamente 10 caracteres: DD/MM/AAAA, sin espacios ni caracteres invisibles", () => {
    for (const [instant, expected] of [...TC_116, ...MORE]) {
      const text = formatDate(new Date(instant));
      expect(text.length, `${instant}: largo`).toBe(10);
      expect(text, `${instant}: solo cifras y barras`).toMatch(/^[0-9]{2}\/[0-9]{2}\/[0-9]{4}$/);
      expect(text, `${instant}: texto exacto`).toBe(expected);
    }
  });

  // La zona de la máquina no cambia el resultado. process.env.TZ se cambia en la propia prueba; la guarda comprueba
  // que el cambio de verdad actuó (si no, la prueba pasaría sin vigilar nada).
  const originalTz = process.env.TZ;
  afterEach(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  const machineZones: [string, number][] = [
    ["Asia/Tokyo", 1], // 13:30 del 1 de enero
    ["Pacific/Kiritimati", 1], // UTC+14: 18:30 del 1 de enero
    ["Pacific/Pago_Pago", 31], // UTC−11: 17:30 del 31 de diciembre
    ["America/Los_Angeles", 31], // 8:30 p. m. del 31 de diciembre
    ["UTC", 1], // 04:30 del 1 de enero
  ];
  for (const [zone, localDay] of machineZones) {
    it(`TC-116 (zona de la máquina) — con la máquina en ${zone}, 2027-01-01T04:30:00Z sigue siendo 31/12/2026 y 2027-01-01T05:00:00Z sigue siendo 01/01/2027`, () => {
      process.env.TZ = zone;
      const probe = new Date("2027-01-01T04:30:00.000Z");
      expect(probe.getDate(), `guarda: la máquina de la prueba quedó en ${zone}`).toBe(localDay);
      expect(formatDate(probe)).toBe("31/12/2026");
      expect(formatDate(new Date("2027-01-01T05:00:00.000Z"))).toBe("01/01/2027");
      expect(formatDate(new Date("2028-03-01T03:00:00.000Z"))).toBe("29/02/2028");
    });
  }
});
