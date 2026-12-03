// Safari-Falle (Xavier, 03.12.2026, iPhone 13 Pro): Hat ein Element ein
// Seitenverhaeltnis (aspect-*) UND eine Hoechstgroesse (max-h-*/max-w-*),
// uebertraegt Safari die Grenze ueber das Seitenverhaeltnis auf die andere
// Seite. Chrome tut das nicht - in den Playwright-Fotos (Chromium) sieht man
// den Fehler deshalb nicht. Die Ponyweide war so auf dem iPhone nur ein
// kleines Quadrat. Hier wird verhindert, dass die Kombination zurueckkommt.
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const WURZEL = path.join(__dirname, "..");

function tsxDateien(ordner: string): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const voll = path.join(ordner, name);
    if (statSync(voll).isDirectory()) return tsxDateien(voll);
    return name.endsWith(".tsx") && !name.endsWith(".test.tsx") ? [voll] : [];
  });
}

describe("Safari: kein Seitenverhaeltnis zusammen mit Hoechstgroesse", () => {
  it("in keiner Klassenliste von app/ und components/", () => {
    const treffer: string[] = [];
    for (const datei of [...tsxDateien(path.join(WURZEL, "app")), ...tsxDateien(path.join(WURZEL, "components"))]) {
      const text = readFileSync(datei, "utf8");
      for (const m of text.matchAll(/className="([^"]*)"/g)) {
        const klassen = m[1].split(/\s+/);
        const seitenverhaeltnis = klassen.some((k) => /(^|:)aspect-/.test(k));
        const hoechst = klassen.some((k) => /(^|:)max-[hw]-/.test(k));
        if (seitenverhaeltnis && hoechst) treffer.push(`${path.relative(WURZEL, datei)}: ${m[1]}`);
      }
    }
    expect(treffer).toEqual([]);
  });
});
