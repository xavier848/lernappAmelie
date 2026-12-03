import { describe, expect, it } from "vitest";
import { groupTopicsByCategory, CATEGORIES } from "./categories";
import type { TopicWithLessons } from "@/lib/types";

function topic(slug: string): TopicWithLessons {
  return { id: slug, slug, title: slug, icon: "📘", sort: 0, published: true, lessons: [] } as unknown as TopicWithLessons;
}

describe("groupTopicsByCategory", () => {
  it("ordnet Themen ihren Bereichen zu und lässt leere weg", () => {
    const groups = groupTopicsByCategory([topic("badezimmer"), topic("englisch")]);
    expect(groups.map((g) => g.slug)).toEqual(["putzen-wohnen", "sprachen"]);
    expect(groups[0].topics.map((t) => t.slug)).toEqual(["badezimmer"]);
  });

  it("unbekannte Themen landen in 'Weitere Themen'", () => {
    const groups = groupTopicsByCategory([topic("badezimmer"), topic("neues-thema")]);
    const rest = groups.find((g) => g.slug === "sonstiges");
    expect(rest?.topics.map((t) => t.slug)).toEqual(["neues-thema"]);
  });

  it("Pruefungs-Themen landen in keinem Bereich, auch nicht in 'Weitere Themen'", () => {
    const groups = groupTopicsByCategory([
      topic("badezimmer"),
      topic("pruefung-unfall-arbeitsplatz-hygiene"),
    ]);
    expect(groups.map((g) => g.slug)).toEqual(["putzen-wohnen"]);
  });

  it("Vitamine und Textilien sind normale Themen in ihren Bereichen (2026-12-03)", () => {
    const groups = groupTopicsByCategory([
      topic("ernaehrung"),
      topic("pruefung-vitamine"),
      topic("kochen"),
      topic("textilkunde"),
      topic("pruefung-textilien"),
      topic("pruefung-wahrnehmung"),
    ]);
    const bereich = (slug: string) => groups.find((g) => g.slug === slug)?.topics.map((t) => t.slug);
    expect(bereich("kueche-essen")).toEqual(["ernaehrung", "pruefung-vitamine", "kochen"]);
    expect(bereich("putzen-wohnen")).toEqual(["textilkunde", "pruefung-textilien"]);
    expect(groups.some((g) => g.topics.some((t) => t.slug === "pruefung-wahrnehmung"))).toBe(false);
    expect(groups.some((g) => g.slug === "sonstiges")).toBe(false);
  });

  it("Politik und Gesellschaft: drei getrennte Bereiche in Mamas Reihenfolge (2026-12-01)", () => {
    const groups = groupTopicsByCategory([
      topic("pflichten-arbeitsvertrag"),
      topic("arbeitssicherheit"),
      topic("entgeltfortzahlungsgesetz"),
      topic("ausbildung"),
      topic("jugendarbeitsschutz"),
      topic("arbeitszeitgesetz"),
      topic("arbeitsvertrag"),
    ]);
    expect(groups.map((g) => g.slug)).toEqual([
      "arbeit-sicherheit",
      "jugendarbeitsschutzgesetz",
      "schutzgesetze",
      "ausbildung-arbeitsvertrag",
    ]);
    expect(groups[0].topics.map((t) => t.slug)).toEqual(["arbeitssicherheit"]);
    expect(groups[1].topics.map((t) => t.slug)).toEqual(["jugendarbeitsschutz"]);
    expect(groups[2].topics.map((t) => t.slug)).toEqual([
      "arbeitszeitgesetz",
      "entgeltfortzahlungsgesetz",
    ]);
    expect(groups[3].topics.map((t) => t.slug)).toEqual([
      "ausbildung",
      "arbeitsvertrag",
      "pflichten-arbeitsvertrag",
    ]);
  });

  it("die drei PuG-Bereiche heissen wie in Mamas Nachricht", () => {
    const titel = (slug: string) =>
      CATEGORIES.find((c) => c.slug === slug)?.title.replace(/­/g, "");
    expect(titel("jugendarbeitsschutzgesetz")).toBe("Jugendarbeitsschutzgesetz");
    expect(titel("schutzgesetze")).toBe("Arbeitsschutzgesetze für Erwachsene");
    expect(titel("ausbildung-arbeitsvertrag")).toBe("Ausbildung und Arbeitsvertrag");
  });

  it("jedes echte Thema ist genau einem Bereich zugeordnet (keine Dopplung)", () => {
    const seen = new Set<string>();
    for (const cat of CATEGORIES) {
      for (const slug of cat.topicSlugs) {
        expect(seen.has(slug)).toBe(false);
        seen.add(slug);
      }
    }
  });
});
