// Inhalt "Schutzgesetze fuer Arbeitnehmer" (Mama, 2026-11-30): die 4 GGSD-
// Blaetter als eigener Lernbereich. Diese Tests halten die Absprachen fest:
// nichts aus dem Jugendarbeitsschutzgesetz, ein Thema je Gesetz, kleine
// Lektionen und alles schema-gueltig.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "./categories";
import { lessonSchema } from "./content-schema";
import { STANDARD_CONFIG } from "./lernfluss";

const BEREICH = CATEGORIES.find((c) => c.slug === "schutzgesetze");
const CONTENT = path.join(process.cwd(), "content");

function lektionen(topicSlug: string) {
  const ordner = path.join(CONTENT, "lessons", topicSlug);
  return readdirSync(ordner)
    .filter((datei) => datei.endsWith(".json"))
    .map((datei) => JSON.parse(readFileSync(path.join(ordner, datei), "utf8")));
}

// Werte aus den Jugendarbeitsschutz-Lektionen (Pausen, Ruhezeit, Urlaub
// nach Alter), die bei den Erwachsenen anders sind und hier nie auftauchen
// sollen - auch nicht als falsche Antwort.
const NUR_JUGENDARBEITSSCHUTZ = [
  "12 Stunden",
  "60 Minuten",
  "4,5 Stunden",
  "40 Stunden",
  "25 Werktage",
  "27 Werktage",
  "30 Werktage",
  "Jugend",
];

describe("Schutzgesetze fuer Arbeitnehmer", () => {
  it("haben einen eigenen Bereich mit einem Thema je Gesetz und einer Wiederholung", () => {
    expect(BEREICH?.topicSlugs).toEqual([
      "arbeitszeitgesetz",
      "mutterschutzgesetz",
      "schwerbehinderte-arbeitnehmer",
      "bundesurlaubsgesetz",
      "entgeltfortzahlungsgesetz",
      "schutzgesetze-wiederholen",
    ]);
    const themen = JSON.parse(readFileSync(path.join(CONTENT, "topics.json"), "utf8")) as {
      slug: string;
    }[];
    for (const slug of BEREICH!.topicSlugs) {
      expect(themen.some((t) => t.slug === slug), slug).toBe(true);
    }
  });

  it("hat nur gueltige Lektionen, die zu ihrem Thema gehoeren", () => {
    for (const thema of BEREICH!.topicSlugs) {
      const liste = lektionen(thema);
      expect(liste.length, thema).toBeGreaterThan(0);
      for (const lektion of liste) {
        const ergebnis = lessonSchema.safeParse(lektion);
        expect(ergebnis.success, lektion.slug).toBe(true);
        expect(lektion.topic_slug).toBe(thema);
        expect(lektion.slug.startsWith(`${thema}-`), lektion.slug).toBe(true);
      }
    }
  });

  it("bleibt klein: 6 bis 10 Uebungen je Lektion, kein Thema macht mitten drin Pause", () => {
    for (const thema of BEREICH!.topicSlugs) {
      const liste = lektionen(thema);
      // Regel B des Lernflusses: Pause erst nach so vielen Lektionen am Stueck.
      expect(liste.length, thema).toBeLessThanOrEqual(STANDARD_CONFIG.themaAmStueck);
      for (const lektion of liste) {
        expect(lektion.exercises.length, lektion.slug).toBeGreaterThanOrEqual(6);
        expect(lektion.exercises.length, lektion.slug).toBeLessThanOrEqual(10);
      }
    }
  });

  it("vermischt nichts mit dem Jugendarbeitsschutzgesetz", () => {
    for (const thema of BEREICH!.topicSlugs) {
      for (const lektion of lektionen(thema)) {
        const text = JSON.stringify(lektion);
        for (const wert of NUR_JUGENDARBEITSSCHUTZ) {
          expect(text.includes(wert), `${lektion.slug}: ${wert}`).toBe(false);
        }
      }
    }
  });
});
