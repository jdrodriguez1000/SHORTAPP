// Estados de F-005 que construye el lote 2 (paso P-3), para las capturas del designer (plan VS-003 §5.8):
// 1 "Una sola página", 5 "Vacío", 7 "No se pudieron cargar, al abrir", 11 "Texto largo sin espacios" y "Cargando al abrir".
// Las filas todavía no llevan botones (llegan en el lote 4). Datos: los de la maqueta _project/design/F-005/mockup-a.html,
// SIEMPRE inventados (plan §5.6, R-5): nada viene de la base real.
// Está en un módulo aparte para poder llevar la pantalla a cada estado sin guardar imágenes (prueba de las pruebas).
// Foco: todos los estados de este lote se alcanzan abriendo el panel, así que el foco es "Dirección larga" (F-005 §5.2).
import { expect, type Page } from "@playwright/test";
import {
  expectEmptyListState,
  expectListState,
  expectLoadErrorState,
  expectLoadingOnOpenState,
  LONG_TEXT_LINKS,
  position,
  readList,
  seedMockupLinks,
} from "./link-list-checks";
import type { ListSupport } from "./link-list-support";
import { expectLinkListSettled, openPanel } from "./shorten-form-checks";

export type ListCaptureState = {
  file: string;
  /** Lleva la pantalla al estado. Devuelve `release` si dejó una respuesta retenida (se libera al terminar la captura). */
  reach: (page: Page, support: ListSupport) => Promise<{ release?: () => void }>;
};

export const LIST_CAPTURE_STATES: ListCaptureState[] = [
  {
    file: "f005-estado-1-una-sola-pagina",
    reach: async (page, support) => {
      const rows = await seedMockupLinks(support);
      await support.connect(page.context());
      await openPanel(page);
      await expectLinkListSettled(page);
      await expectListState(page, rows, position(1, 1), "estado 1");
      return {};
    },
  },
  {
    file: "f005-estado-5-vacio",
    reach: async (page, support) => {
      await support.connect(page.context());
      await openPanel(page);
      await expectLinkListSettled(page);
      await expectEmptyListState(page, "estado 5");
      return {};
    },
  },
  {
    file: "f005-estado-7-no-se-pudieron-cargar-al-abrir",
    reach: async (page, support) => {
      const controls = await support.connect(page.context());
      controls.fail("server");
      await openPanel(page);
      await expectLoadErrorState(page, "estado 7");
      return {};
    },
  },
  {
    file: "f005-estado-11-texto-largo",
    reach: async (page, support) => {
      await support.seed(LONG_TEXT_LINKS);
      await support.connect(page.context());
      await openPanel(page);
      await expectLinkListSettled(page);
      await expect2Rows(page);
      return {};
    },
  },
  {
    file: "f005-cargando-al-abrir",
    reach: async (page, support) => {
      await seedMockupLinks(support);
      const controls = await support.connect(page.context());
      const held = controls.hold(); // no se libera hasta terminar la captura: la foto muestra "Cargando…"
      await openPanel(page);
      await expectLoadingOnOpenState(page, "cargando al abrir");
      return { release: held.release };
    },
  },
];

async function expect2Rows(page: Page): Promise<void> {
  await expect.poll(async () => (await readList(page)).counts["link-row"], { message: "estado 11: se ven las 2 filas" }).toBe(2);
}
