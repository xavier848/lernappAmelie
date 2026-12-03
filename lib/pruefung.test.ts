import { describe, expect, it } from "vitest";
import {
  anstehendeSchulaufgaben,
  baueVersuchsStatistik,
  findeSchulaufgabe,
  istPruefungsThema,
  istSicher,
  kurzName,
  mitKontext,
  pruefungsPfad,
  schulaufgabenTag,
  stoffLektionen,
  tageBis,
  testPrioritaet,
  trennePruefungsThemen,
  waehleTestUebungen,
  wannText,
  type Schulaufgabe,
  type TestUebung,
} from "./pruefung";
import { splitPrompt } from "./prompt-format";

/** Einfacher deterministischer Zufall fuer reproduzierbare Tests. */
function seeded(seed = 1): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function uebung(id: string, lessonId: string): TestUebung {
  return { id, lessonId, type: "multiple_choice", data: {} };
}

describe("istPruefungsThema", () => {
  it("erkennt Pruefungs-Themen am Praefix", () => {
    expect(istPruefungsThema("pruefung-unfall-arbeitsplatz-hygiene")).toBe(true);
    expect(istPruefungsThema("arbeitssicherheit")).toBe(false);
    expect(istPruefungsThema(null)).toBe(false);
    expect(istPruefungsThema(undefined)).toBe(false);
  });

  it("Pruefungen, die vorbei sind, sind wieder normale Themen (Xavier, 2026-12-03)", () => {
    expect(istPruefungsThema("pruefung-vitamine")).toBe(false);
    expect(istPruefungsThema("pruefung-textilien")).toBe(false);
    expect(istPruefungsThema("pruefung-wahrnehmung")).toBe(true);
    expect(istPruefungsThema("pruefung-reinigungsarten")).toBe(true);
  });
});

describe("pruefungsPfad", () => {
  it("fuehrt zur eigenen Seite der Pruefung", () => {
    expect(pruefungsPfad("pruefung-textilien")).toBe(
      "/pruefungstraining/pruefung-textilien",
    );
  });
});

describe("kurzName", () => {
  it("nimmt den Teil vor Doppelpunkt, Komma oder &", () => {
    expect(kurzName("Textilien: Baumwolle, Leinen & Seide")).toBe("Textilien");
    expect(kurzName("Wahrnehmung, Beobachtung & Wahrnehmungsfehler")).toBe(
      "Wahrnehmung",
    );
    expect(kurzName("Unfallschutz, Arbeitsplatz & Hygiene")).toBe("Unfallschutz");
    expect(kurzName("Vitamine")).toBe("Vitamine");
  });

  it("nimmt den ganzen Titel, wenn vorne nichts steht", () => {
    expect(kurzName(": Seide")).toBe(": Seide");
  });
});

describe("trennePruefungsThemen", () => {
  it("trennt ohne die Reihenfolge zu aendern", () => {
    const { normal, pruefung } = trennePruefungsThemen([
      { slug: "badezimmer" },
      { slug: "pruefung-a" },
      { slug: "kueche" },
      { slug: "pruefung-b" },
    ]);
    expect(normal.map((t) => t.slug)).toEqual(["badezimmer", "kueche"]);
    expect(pruefung.map((t) => t.slug)).toEqual(["pruefung-a", "pruefung-b"]);
  });
});

describe("baueVersuchsStatistik", () => {
  it("zaehlt Versuche und merkt sich die NEUESTE Antwort (erste Zeile)", () => {
    const stats = baueVersuchsStatistik([
      { exercise_id: "x", correct: true },
      { exercise_id: "x", correct: false },
      { exercise_id: "y", correct: false },
    ]);
    expect(stats.get("x")).toEqual({ correct: 1, wrong: 1, lastCorrect: true });
    expect(stats.get("y")).toEqual({ correct: 0, wrong: 1, lastCorrect: false });
  });
});

describe("istSicher", () => {
  it("sicher = letzte Antwort richtig", () => {
    const stats = baueVersuchsStatistik([
      { exercise_id: "a", correct: true },
      { exercise_id: "a", correct: false },
      { exercise_id: "b", correct: false },
      { exercise_id: "b", correct: true },
    ]);
    expect(istSicher(stats, "a")).toBe(true);
    expect(istSicher(stats, "b")).toBe(false);
    expect(istSicher(stats, "nie")).toBe(false);
  });
});

describe("testPrioritaet", () => {
  it("noch nie beantwortet vor zuletzt falsch vor frueher falsch vor immer richtig", () => {
    const stats = baueVersuchsStatistik([
      { exercise_id: "zuletztFalsch", correct: false },
      { exercise_id: "zuletztFalsch", correct: true },
      { exercise_id: "frueherFalsch", correct: true },
      { exercise_id: "frueherFalsch", correct: false },
      { exercise_id: "richtig", correct: true },
    ]);
    const neu = testPrioritaet(stats, "neu");
    const zuletztFalsch = testPrioritaet(stats, "zuletztFalsch");
    const frueherFalsch = testPrioritaet(stats, "frueherFalsch");
    const richtig = testPrioritaet(stats, "richtig");
    expect(neu).toBeGreaterThan(zuletztFalsch);
    expect(zuletztFalsch).toBeGreaterThan(frueherFalsch);
    expect(frueherFalsch).toBeGreaterThan(richtig);
    expect(richtig).toBe(0);
  });
});

describe("waehleTestUebungen", () => {
  const alle = [
    uebung("a1", "A"),
    uebung("a2", "A"),
    uebung("a3", "A"),
    uebung("b1", "B"),
    uebung("b2", "B"),
    uebung("c1", "C"),
  ];

  it("liefert hoechstens so viele Uebungen wie gewuenscht, ohne Doppelte", () => {
    const test = waehleTestUebungen(alle, new Map(), 4, seeded(3));
    expect(test).toHaveLength(4);
    expect(new Set(test.map((u) => u.id)).size).toBe(4);
  });

  it("verteilt ueber alle Lektionen, bevor eine Lektion doppelt drankommt", () => {
    const test = waehleTestUebungen(alle, new Map(), 3, seeded(7));
    expect(new Set(test.map((u) => u.lessonId))).toEqual(new Set(["A", "B", "C"]));
  });

  it("nimmt innerhalb einer Lektion zuerst Ungeuebtes und Falsches", () => {
    const stats = new Map([
      ["a1", { correct: 4, wrong: 0 }],
      ["a2", { correct: 2, wrong: 0 }],
      ["b1", { correct: 5, wrong: 0 }],
    ]);
    const test = waehleTestUebungen(alle, stats, 3, seeded(11));
    const ids = test.map((u) => u.id);
    expect(ids).toContain("a3");
    expect(ids).toContain("b2");
    expect(ids).toContain("c1");
  });

  it("gibt alles zurueck, wenn weniger Uebungen da sind als gewuenscht", () => {
    expect(waehleTestUebungen(alle, new Map(), 50, seeded(5))).toHaveLength(6);
    expect(waehleTestUebungen([], new Map(), 5, seeded(5))).toEqual([]);
  });
});

describe("waehleTestUebungen mit Gruppen (Schulaufgabe)", () => {
  it("verteilt ueber die Gruppen statt ueber die Lektionen", () => {
    // Gruppe a: 1 Lektion mit 2 Fragen. Gruppe b: 10 Lektionen mit je 3 Fragen.
    const uebungen: TestUebung[] = [
      { ...uebung("a1", "la"), gruppe: "a" },
      { ...uebung("a2", "la"), gruppe: "a" },
      ...Array.from({ length: 30 }, (_, i) => ({ ...uebung(`b${i}`, `lb${i % 10}`), gruppe: "b" })),
    ];
    for (let seed = 1; seed <= 20; seed++) {
      const test = waehleTestUebungen(uebungen, new Map(), 4, seeded(seed));
      expect(test.filter((u) => u.gruppe === "a")).toHaveLength(2);
      expect(test.filter((u) => u.gruppe === "b")).toHaveLength(2);
    }
  });
});

const TEST_SA: Schulaufgabe = {
  slug: "schulaufgabe-test",
  titel: "Testfach",
  icon: "🧪",
  datum: "2026-12-15",
  stoff: [
    { titel: "Thema A ganz", themen: ["a"], kontext: "A", link: "/thema/a" },
    { titel: "Nur B2 und C1", lektionen: ["b2", "c1"], kontext: "B und C", link: "/thema/b" },
    { titel: "Gibt es nicht", themen: ["weg"], lektionen: ["auch-weg"], kontext: "X", link: "/" },
  ],
};

describe("Schulaufgaben", () => {
  it("zeigt eine Schulaufgabe bis einschliesslich zu ihrem Tag, frueheste zuerst", () => {
    const spaeter = { ...TEST_SA, slug: "spaeter", datum: "2027-01-20" };
    const vorbei = { ...TEST_SA, slug: "vorbei", datum: "2026-11-30" };
    const liste = [spaeter, vorbei, TEST_SA];
    expect(anstehendeSchulaufgaben("2026-12-03", liste).map((s) => s.slug)).toEqual([
      "schulaufgabe-test",
      "spaeter",
    ]);
    expect(anstehendeSchulaufgaben("2026-12-15", liste).map((s) => s.slug)).toEqual([
      "schulaufgabe-test",
      "spaeter",
    ]);
    expect(anstehendeSchulaufgaben("2026-12-16", liste).map((s) => s.slug)).toEqual(["spaeter"]);
  });

  it("findet eine Schulaufgabe ueber ihre Adresse", () => {
    expect(findeSchulaufgabe("schulaufgabe-test", [TEST_SA])).toBe(TEST_SA);
    expect(findeSchulaufgabe("pruefung-wahrnehmung", [TEST_SA])).toBeNull();
  });

  it("ordnet jedem Punkt seine Lektionen zu und laesst Fehlendes weg", () => {
    const l = (slug: string, sort: number) => ({ slug, sort });
    const themen = [
      { slug: "a", lessons: [l("a2", 2), l("a1", 1)] },
      { slug: "b", lessons: [l("b1", 1), l("b2", 2)] },
      { slug: "c", lessons: [l("c1", 1)] },
    ];
    const stoff = stoffLektionen(TEST_SA, themen);
    expect(stoff.map((s) => s.lektionen.map((x) => x.slug))).toEqual([
      ["a1", "a2"],
      ["b2", "c1"],
      [],
    ]);
    expect(stoff[0].stoff).toBe(TEST_SA.stoff[0]);
  });

  it("setzt den Kontext als Vorspann vor die Frage, den die Anzeige klein zeigt", () => {
    const data = { prompt: "⏸️ Wie lange ist die Pause?", options: [] };
    const mit = mitKontext(data, "Jugendarbeitsschutzgesetz, für Jugendliche") as typeof data;
    expect(mit.prompt).toBe("Jugendarbeitsschutzgesetz, für Jugendliche: ⏸️ Wie lange ist die Pause?");
    expect(mit.options).toBe(data.options);
    expect(data.prompt).toBe("⏸️ Wie lange ist die Pause?");
    expect(splitPrompt(mit.prompt).lead).toBe("Jugendarbeitsschutzgesetz, für Jugendliche:");
    expect(mitKontext(null, "X")).toBeNull();
    expect(mitKontext({ text: "ohne prompt" }, "X")).toEqual({ text: "ohne prompt" });
  });

  it("rechnet die Tage bis zur Schulaufgabe", () => {
    expect(tageBis("2026-12-15", "2026-12-03")).toBe(12);
    expect(tageBis("2026-12-15", "2026-12-15")).toBe(0);
    expect(tageBis("2027-01-01", "2026-12-31")).toBe(1);
    expect(wannText("2026-12-15", "2026-12-03")).toBe("in 12 Tagen");
    expect(wannText("2026-12-15", "2026-12-14")).toBe("morgen");
    expect(wannText("2026-12-15", "2026-12-15")).toBe("heute");
    expect(schulaufgabenTag("2026-12-15")).toBe("Dienstag, 15.12.");
  });
});

