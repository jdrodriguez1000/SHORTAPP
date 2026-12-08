import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Vigila que ningún código corto pueda tapar una ruta de la app (plan §3 P-9, pedido 5; riesgo R-2).
// Un código corto tiene exactamente 6 caracteres de a-z, A-Z y 0-9 (TC-036).
function findCodeShapedNames(names: string[]): string[] {
  return names.filter((name) => /^[A-Za-z0-9]{6}$/.test(name));
}

const APP_FOLDER = fileURLToPath(new URL("../../app/", import.meta.url));
const PUBLIC_FOLDER = fileURLToPath(new URL("../../../public/", import.meta.url));

/** Carpetas de primer nivel de src/app (las rutas propias de la app), sin la ruta de los códigos. */
function appRouteFolders(): string[] {
  return readdirSync(APP_FOLDER, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "[shortCode]")
    .map((entry) => entry.name);
}

describe("P-9: no shortCode can cover a route of the app", () => {
  it("P-9 (control): the detector finds the 6-character name and only it", () => {
    const names = ["admin", "api", "signin", "styles.css"];

    const found = findCodeShapedNames(names);

    expect(found).toStrictEqual(["signin"]);
  });

  it("P-9: no top-level folder of src/app and no file of public/ has the shape of a shortCode", () => {
    const names = [...appRouteFolders(), ...readdirSync(PUBLIC_FOLDER)];

    const found = findCodeShapedNames(names);

    expect(found).toStrictEqual([]);
  });
});
