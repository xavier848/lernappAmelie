// Schulaufgaben (lib/pruefung.ts, SCHULAUFGABEN): Jeder Eintrag zeigt auf
// Lektionen, die es wirklich gibt, und haelt die Absprachen mit Mama ein
// (Jugendliche und Erwachsene getrennt, nur Stoff vom Stoffzettel).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SCHULAUFGABEN } from "./pruefung";
import { splitPrompt } from "./prompt-format";

const CONTENT = path.join(process.cwd(), "content");
const themen = JSON.parse(readFileSync(path.join(CONTENT, "topics.json"), "utf8")) as {
  slug: string;
}[];
const themenSlugs = new Set(themen.map((t) => t.slug));

function lektionenVon(thema: string): string[] {
  return readdirSync(path.join(CONTENT, "lessons", thema))
    .filter((d) => d.endsWith(".json"))
    .map((d) => JSON.parse(readFileSync(path.join(CONTENT, "lessons", thema, d), "utf8")).slug);
}
const alleLektionen = new Set([...themenSlugs].flatMap((t) => {
  try {
    return lektionenVon(t);
  } catch {
    return [];
  }
}));

describe("SCHULAUFGABEN", () => {
  it("haben eindeutige Adressen, die kein Thema belegt", () => {
    const slugs = SCHULAUFGABEN.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of SCHULAUFGABEN) {
      expect(themenSlugs.has(s.slug), s.slug).toBe(false);
      expect(s.slug.startsWith("pruefung-"), s.slug).toBe(false);
      expect(s.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("zeigen nur auf Themen und Lektionen, die es gibt, und keine Lektion doppelt", () => {
    for (const s of SCHULAUFGABEN) {
      const gesehen = new Set<string>();
      for (const punkt of s.stoff) {
        const slugs = [
          ...(punkt.themen ?? []).flatMap((t) => {
            expect(themenSlugs.has(t), `${s.slug}: Thema ${t}`).toBe(true);
            return lektionenVon(t);
          }),
          ...(punkt.lektionen ?? []),
        ];
        expect(slugs.length, `${s.slug}: ${punkt.titel}`).toBeGreaterThan(0);
        for (const l of slugs) {
          expect(alleLektionen.has(l), `${s.slug}: Lektion ${l}`).toBe(true);
          expect(gesehen.has(l), `${s.slug}: Lektion ${l} doppelt`).toBe(false);
          gesehen.add(l);
        }
      }
    }
  });

  it("haben einen kurzen Kontext, den die Anzeige als Vorspann erkennt", () => {
    for (const s of SCHULAUFGABEN) {
      for (const punkt of s.stoff) {
        expect(punkt.kontext.length, punkt.kontext).toBeLessThanOrEqual(60);
        expect(splitPrompt(`${punkt.kontext}: 🧪 Eine Frage? Noch ein Satz.`).lead).toBe(
          `${punkt.kontext}:`,
        );
      }
    }
  });
});

describe("Schulaufgabe Politik und Gesellschaft am 15.12.", () => {
  const pug = SCHULAUFGABEN.find((s) => s.slug === "schulaufgabe-pug-15-12");

  it("folgt dem Stoffzettel (8 Punkte) und dem handgeschriebenen Zettel (+ Entwicklungsmoeglichkeiten)", () => {
    expect(pug?.datum).toBe("2026-12-15");
    expect(pug?.stoff).toHaveLength(9);
  });

  it("fragt beim Unterschied Fort-/Weiterbildung nur die Lektion zum Unterschied ab", () => {
    const unterschied = pug!.stoff.find((p) => p.titel.startsWith("Unterschied Fortbildung"));
    expect(unterschied?.themen).toBeUndefined();
    expect(unterschied?.lektionen).toEqual(["fortbildung-weiterbildung-01-unterschied"]);
    const treppe = pug!.stoff.find((p) => p.titel === "Berufliche Entwicklungsmöglichkeiten");
    expect(treppe?.lektionen).toEqual(["fortbildung-weiterbildung-02-entwicklungsmoeglichkeiten"]);
  });

  it("trennt Jugendarbeitsschutz und Schutzgesetze fuer Erwachsene, auch im Kontext", () => {
    const jugend = pug!.stoff.filter((p) => (p.themen ?? []).includes("jugendarbeitsschutz"));
    expect(jugend).toHaveLength(1);
    expect(jugend[0].kontext).toMatch(/Jugendliche/);
    for (const punkt of pug!.stoff) {
      if (punkt === jugend[0]) continue;
      expect(punkt.kontext, punkt.titel).not.toMatch(/Jugend/);
    }
    const erwachsene = pug!.stoff.find((p) => (p.themen ?? []).includes("arbeitszeitgesetz"));
    expect(erwachsene?.kontext).toMatch(/Erwachsene/);
  });

  it("laesst weg, was nicht auf dem Stoffzettel steht", () => {
    const alles = pug!.stoff.flatMap((p) => [...(p.themen ?? []), ...(p.lektionen ?? [])]);
    expect(alles).not.toContain("schwerbehinderte-arbeitnehmer");
    expect(alles).not.toContain("ausbildung-02-freie-berufswahl");
    expect(alles).not.toContain("berufsbildungsgesetz-03-ausbildungsvertrag-kuendigung");
    expect(alles).not.toContain("schutzgesetze-wiederholen-01-welches-gesetz");
  });
});
