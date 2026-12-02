// Pruefungs-Training Wahrnehmung (Schulaufgabe Personenbetreuung am
// 08.12.2026): Die Lektionen 20 bis 31 ergaenzen den Stoff aus dem Lernheft
// der Lehrerin (17 Seiten). Diese Tests halten fest: luekenlose Reihenfolge,
// kleine gueltige Lektionen, unklare Stellen des Blattes werden nicht
// abgefragt, keine echten Namen.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { lessonSchema } from "./content-schema";

const ORDNER = path.join(process.cwd(), "content", "lessons", "pruefung-wahrnehmung");

const LEKTIONEN = readdirSync(ORDNER)
  .filter((datei) => datei.endsWith(".json"))
  .map((datei) => {
    const roh = readFileSync(path.join(ORDNER, datei), "utf8");
    return { datei, roh, lektion: JSON.parse(roh) };
  });

const NEU = LEKTIONEN.filter((l) => l.lektion.sort >= 20);

describe("Pruefungs-Training Wahrnehmung: Lernheft der Lehrerin", () => {
  it("hat die Lektionen 1 bis 31 ohne Luecke und ohne doppelte Nummer", () => {
    const sorts = LEKTIONEN.map((l) => l.lektion.sort).sort((a, b) => a - b);
    expect(sorts).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
    const slugs = new Set(LEKTIONEN.map((l) => l.lektion.slug));
    expect(slugs.size).toBe(LEKTIONEN.length);
  });

  it("die neuen Lektionen sind gueltig, klein und haben einen Lernzettel", () => {
    expect(NEU.length).toBe(12);
    for (const { datei, lektion } of NEU) {
      expect(lessonSchema.safeParse(lektion).success, lektion.slug).toBe(true);
      expect(datei).toBe(`${lektion.slug}.json`);
      expect(lektion.topic_slug).toBe("pruefung-wahrnehmung");
      expect(lektion.intro, lektion.slug).toContain("MERKE:");
      expect(lektion.exercises.length, lektion.slug).toBeGreaterThanOrEqual(6);
      expect(lektion.exercises.length, lektion.slug).toBeLessThanOrEqual(10);
    }
  });

  it("fragt die zwei unklar markierten Saetze von Seite 16 nicht ab", () => {
    for (const { roh, lektion } of NEU) {
      expect(roh.includes("achtet nicht auf Sauberkeit"), lektion.slug).toBe(false);
      expect(roh.includes("unfreundlich zu den Gästen"), lektion.slug).toBe(false);
    }
  });

  it("hat keinen Lueckentext zum Verbinden mehr (Mama, 01.12.: zu schwer)", () => {
    for (const { lektion } of LEKTIONEN) {
      for (const uebung of lektion.exercises) {
        const frage = String(uebung.data.prompt ?? "");
        expect(uebung.type === "match_pairs" && frage.includes("Lückentext"), lektion.slug).toBe(false);
      }
    }
  });

  it("nennt keine echten Namen vom Blatt (Lehrerin, Zitat-Urheber)", () => {
    for (const { roh, lektion } of NEU) {
      expect(roh.includes("Engelbrecht"), lektion.slug).toBe(false);
      expect(roh.includes("Einstein"), lektion.slug).toBe(false);
    }
  });
});
