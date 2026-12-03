// Politik und Gesellschaft (Mama, 2026-12-01): der Stoff der Schulaufgabe am
// 15.12. in drei Bereichen. Diese Tests halten die Absprachen fest:
// Jugendarbeitsschutz und Schutzgesetze fuer Erwachsene bleiben getrennt, der
// Arbeitsvertrag steht nicht mehr beim Jugendarbeitsschutz, und der neue
// Bereich "Ausbildung und Arbeitsvertrag" bleibt klein und ohne Jugend-Stoff.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "./categories";
import { lessonSchema } from "./content-schema";
import { STANDARD_CONFIG } from "./lernfluss";

const CONTENT = path.join(process.cwd(), "content");

function bereich(slug: string) {
  const b = CATEGORIES.find((c) => c.slug === slug);
  if (!b) throw new Error(`Bereich ${slug} fehlt`);
  return b;
}

function lektionen(topicSlug: string) {
  const ordner = path.join(CONTENT, "lessons", topicSlug);
  return readdirSync(ordner)
    .filter((datei) => datei.endsWith(".json"))
    .map((datei) => ({
      datei,
      roh: readFileSync(path.join(ordner, datei), "utf8"),
    }))
    .map(({ datei, roh }) => ({ datei, roh, lektion: JSON.parse(roh) }));
}

// Werte, die nur im Jugendarbeitsschutz gelten. "12 Stunden" und "60 Minuten"
// stehen hier bewusst nicht: Sie kommen auf den PuG-Blaettern selbst vor
// (Chefin Eva, Pausen im Arbeitsvertrag).
const NUR_JUGENDARBEITSSCHUTZ = [
  "Jugend",
  "4,5 Stunden",
  "40 Stunden",
  "25 Werktage",
  "27 Werktage",
  "30 Werktage",
];

describe("Bereich Ausbildung und Arbeitsvertrag", () => {
  const AUSBILDUNG = bereich("ausbildung-arbeitsvertrag");

  it("hat die sechs Themen in der Reihenfolge des Stoffzettels, alle in topics.json", () => {
    expect(AUSBILDUNG.topicSlugs).toEqual([
      "ausbildung",
      "berufsbildungsgesetz",
      "fortbildung-weiterbildung",
      "arbeitsvertrag",
      "arbeitsvertrag-ueben",
      "pflichten-arbeitsvertrag",
    ]);
    const themen = JSON.parse(readFileSync(path.join(CONTENT, "topics.json"), "utf8")) as {
      slug: string;
    }[];
    for (const slug of AUSBILDUNG.topicSlugs) {
      expect(themen.some((t) => t.slug === slug), slug).toBe(true);
    }
  });

  it("hat nur gueltige, kleine Lektionen ohne Themen-Pause mitten im Stoff", () => {
    for (const thema of AUSBILDUNG.topicSlugs) {
      const liste = lektionen(thema);
      expect(liste.length, thema).toBeGreaterThan(0);
      expect(liste.length, thema).toBeLessThanOrEqual(STANDARD_CONFIG.themaAmStueck);
      const sorts = liste.map((l) => l.lektion.sort).sort((a, b) => a - b);
      expect(sorts, thema).toEqual(sorts.map((_, i) => i + 1));
      for (const { lektion } of liste) {
        expect(lessonSchema.safeParse(lektion).success, lektion.slug).toBe(true);
        expect(lektion.topic_slug).toBe(thema);
        expect(lektion.slug.startsWith(`${thema}-`), lektion.slug).toBe(true);
        expect(lektion.exercises.length, lektion.slug).toBeGreaterThanOrEqual(6);
        expect(lektion.exercises.length, lektion.slug).toBeLessThanOrEqual(10);
      }
    }
  });

  it("vermischt nichts mit dem Jugendarbeitsschutzgesetz", () => {
    for (const thema of AUSBILDUNG.topicSlugs) {
      for (const { roh, lektion } of lektionen(thema)) {
        for (const wert of NUR_JUGENDARBEITSSCHUTZ) {
          expect(roh.includes(wert), `${lektion.slug}: ${wert}`).toBe(false);
        }
      }
    }
  });
});

describe("Bereich Jugendarbeitsschutzgesetz", () => {
  it("enthaelt nur das Thema Jugendarbeitsschutz, ohne die Arbeitsvertrag-Lektionen", () => {
    expect(bereich("jugendarbeitsschutzgesetz").topicSlugs).toEqual(["jugendarbeitsschutz"]);
    const liste = lektionen("jugendarbeitsschutz");
    expect(liste.map((l) => l.lektion.sort).sort((a, b) => a - b)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    for (const { roh, lektion } of liste) {
      expect(roh.includes("Mindestinhalt"), lektion.slug).toBe(false);
    }
  });

  it("teilt kein Thema mit den Schutzgesetzen fuer Erwachsene", () => {
    const jugend = new Set(bereich("jugendarbeitsschutzgesetz").topicSlugs);
    for (const slug of bereich("schutzgesetze").topicSlugs) {
      expect(jugend.has(slug), slug).toBe(false);
    }
  });
});
