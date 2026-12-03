import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseIntro } from "./intro-format";
import { GRAMMATIKEN, findeKapitel, grammatikFuerThema } from "./grammatik";

const themen = JSON.parse(
  readFileSync(path.join(__dirname, "..", "content", "topics.json"), "utf8"),
) as { slug: string }[];

describe("Grammatik zum Nachschlagen", () => {
  it("gehoert zu Themen, die es gibt", () => {
    for (const g of GRAMMATIKEN) {
      expect(themen.map((t) => t.slug)).toContain(g.thema);
    }
  });

  it("findet Englisch-Grammatik und Kapitel mit Nachbarn", () => {
    const g = grammatikFuerThema("englisch-schule");
    expect(g?.sprache).toBe("en-GB");
    expect(grammatikFuerThema("wuf")).toBeUndefined();
    const erstes = findeKapitel("englisch-schule", g!.kapitel[0].slug);
    expect(erstes?.vorher).toBeUndefined();
    expect(erstes?.nachher?.slug).toBe(g!.kapitel[1].slug);
    expect(findeKapitel("englisch-schule", "gibt-es-nicht")).toBeUndefined();
    expect(findeKapitel("wuf", g!.kapitel[0].slug)).toBeUndefined();
  });

  it("hat in jedem Abschnitt Bloecke, die der Lernzettel-Parser versteht", () => {
    for (const g of GRAMMATIKEN) {
      for (const k of g.kapitel) {
        const titel = new Set<string>();
        for (const a of k.abschnitte) {
          expect(titel.has(a.titel), `${k.slug}: ${a.titel} doppelt`).toBe(false);
          titel.add(a.titel);
          const bloecke = parseIntro(a.text);
          expect(bloecke.length, `${k.slug} / ${a.titel}`).toBeGreaterThan(0);
          for (const b of bloecke) {
            if (b.kind === "beispiel") {
              // Vorgelesen wird nur die fremde Seite: keine Pfeile oder Unterstriche
              expect(b.fremd, `${k.slug}: ${b.fremd}`).not.toMatch(/[→_]/);
            }
          }
        }
      }
    }
  });

  it("deckt die drei Buchseiten und den Vergleich ab, ohne die y-Regel von Seite 44", () => {
    const g = grammatikFuerThema("englisch-schule")!;
    expect(g.kapitel.map((k) => k.slug)).toEqual([
      "simple-present",
      "simple-present-frage-verneinung",
      "present-progressive",
      "simple-oder-progressive",
    ]);
    const alles = JSON.stringify(g);
    expect(alles).not.toMatch(/Seite 44|y-Regel/);
    // Kernregeln aus dem Buch
    expect(alles).toMatch(/he, she und it/);
    expect(alles).toMatch(/s, sh, ch, x oder z/);
    expect(alles).toMatch(/doesn't/);
    expect(alles).toMatch(/am, is oder are/);
  });
});
