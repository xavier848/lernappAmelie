// Uebermappen ("Bereiche"): buendeln die vielen Themen in wenige grosse
// Gruppen, damit die Startseite uebersichtlich bleibt. Rein strukturell
// (im Code definiert). Themen ohne Zuordnung landen in "Sonstiges", damit
// nie ein Thema verschwindet, wenn spaeter neue dazukommen.
import type { TopicWithLessons } from "@/lib/types";
import { istPruefungsThema } from "@/lib/pruefung";

export type Category = {
  slug: string;
  title: string;
  icon: string;
  topicSlugs: string[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "putzen-wohnen",
    title: "Putzen & Wohnen",
    icon: "🧽",
    topicSlugs: [
      "badezimmer",
      "schlafzimmer",
      "wohnzimmer",
      "kueche",
      "ferienwohnung",
      "reinigungstechnik",
      "waesche",
      "textilkunde",
      // Ehemaliges Pruefungs-Thema (lib/pruefung.ts, EHEMALIGE_PRUEFUNGEN)
      "pruefung-textilien",
      "naehen",
      "servietten",
      "handtuecher",
    ],
  },
  {
    slug: "kueche-essen",
    title: "Küche & Essen",
    icon: "🍳",
    topicSlugs: [
      "ernaehrung",
      // Ehemaliges Pruefungs-Thema (lib/pruefung.ts, EHEMALIGE_PRUEFUNGEN)
      "pruefung-vitamine",
      "kochen",
      "backen",
      "lebensmittelkunde",
      "kuechentechnik",
      "servieren-tisch",
      "hygiene",
    ],
  },
  {
    slug: "geld-einkaufen",
    title: "Geld & Einkaufen",
    icon: "💶",
    topicSlugs: ["geld-verwalten", "warenwirtschaft", "kaufvertrag"],
  },
  {
    slug: "mathe",
    title: "Mathe",
    icon: "🧮",
    topicSlugs: ["kopfrechnen", "zeit-rechnen", "geld-rechnen", "mengen-masse"],
  },
  {
    slug: "gedaechtnis",
    title: "Gedächtnistraining",
    icon: "🧠",
    topicSlugs: ["gedaechtnis"],
  },
  {
    slug: "menschen-kinder",
    title: "Menschen & Kinder",
    icon: "🧒",
    topicSlugs: [
      "kinder-motorik",
      "kinder-sprache",
      "kinder-spielen",
      "kinder-gefuehle",
      "kinder-sinne",
      "kinder-sicherheit",
      "kinder-sprechen",
      "kinder-foerdern",
      "kinder-alltag",
      "betreuung",
      "wahrnehmung",
      "beobachten",
      "konflikte",
    ],
  },
  {
    slug: "arbeit-sicherheit",
    title: "Arbeit & Sicherheit",
    icon: "🦺",
    topicSlugs: [
      "arbeitssicherheit",
      "abfall-nachhaltigkeit",
      "arbeitsorganisation",
      "kommunikation-beruf",
    ],
  },
  // Politik und Gesellschaft (Mama, 2026-12-01): der Stoff der Schulaufgabe
  // am 15.12. in drei Bereichen, genau wie Mama sie nennt. Bereich 1 und 2
  // bleiben strikt getrennt, damit Amelie die Regeln fuer Jugendliche und
  // Erwachsene nicht verwechselt. Lange Woerter tragen weiche Trennstriche,
  // sonst laufen sie auf dem Handy ueber den Kartenrand.
  {
    slug: "jugendarbeitsschutzgesetz",
    title: "Jugend­arbeits­schutz­gesetz",
    icon: "⚖️",
    topicSlugs: ["jugendarbeitsschutz"],
  },
  {
    // Mama, 2026-11-30: die 4 GGSD-Blaetter "Schutzbestimmungen fuer
    // Arbeitnehmer im Ueberblick" als eigener Lernbereich. Bewusst NICHT
    // beim Jugendarbeitsschutzgesetz (andere Zahlen fuer Erwachsene).
    // Ein Thema je Gesetz wie die Ueberschriften auf den Blaettern; so
    // macht auch kein Thema vorzeitig Pause (Lernfluss Regel B greift erst
    // ab 3 Lektionen am Stueck im selben Thema). Titel seit 2026-12-01 mit
    // Mamas Worten.
    slug: "schutzgesetze",
    title: "Arbeits­schutz­gesetze für Erwachsene",
    icon: "🛡️",
    topicSlugs: [
      "arbeitszeitgesetz",
      "mutterschutzgesetz",
      "schwerbehinderte-arbeitnehmer",
      "bundesurlaubsgesetz",
      "entgeltfortzahlungsgesetz",
      "schutzgesetze-wiederholen",
    ],
  },
  {
    // Gruende fuer eine Ausbildung, freie Berufswahl, duale und schulische
    // Ausbildung, Mindestinhalte und Pflichten im Arbeitsvertrag. Die vier
    // Arbeitsvertrag-Lektionen lagen bis 2026-12-01 im Thema
    // Jugendarbeitsschutz. Hoechstens 3 Lektionen je Thema (Regel B).
    // Seit 2026-12-03 (Mama schickte die Blaetter nach) auch BBiG und Fort-
    // und Weiterbildung, in der Reihenfolge des Stoffzettels.
    slug: "ausbildung-arbeitsvertrag",
    title: "Ausbildung und Arbeits­vertrag",
    icon: "💼",
    topicSlugs: [
      "ausbildung",
      "berufsbildungsgesetz",
      "fortbildung-weiterbildung",
      "arbeitsvertrag",
      "arbeitsvertrag-ueben",
      "pflichten-arbeitsvertrag",
    ],
  },
  {
    slug: "sprachen",
    title: "Sprachen",
    icon: "🗣️",
    topicSlugs: ["englisch", "englisch-schule", "niederlaendisch", "oesterreichisch"],
  },
];

const SONSTIGES: Category = {
  slug: "sonstiges",
  title: "Weitere Themen",
  icon: "📦",
  topicSlugs: [],
};

export type CategoryWithTopics = Category & { topics: TopicWithLessons[] };

/**
 * Ordnet die geladenen Themen ihren Bereichen zu (Reihenfolge wie in
 * CATEGORIES). Nicht zugeordnete Themen kommen ans Ende in "Weitere Themen".
 * Leere Bereiche werden weggelassen. Pruefungs-Themen (lib/pruefung.ts)
 * gehoeren in keinen Bereich - sie haben ihre eigene Seite /pruefungstraining.
 */
export function groupTopicsByCategory(
  allTopics: TopicWithLessons[]
): CategoryWithTopics[] {
  const topics = allTopics.filter((t) => !istPruefungsThema(t.slug));
  const bySlug = new Map(topics.map((t) => [t.slug, t]));
  const used = new Set<string>();

  const result: CategoryWithTopics[] = [];
  for (const cat of CATEGORIES) {
    const catTopics = cat.topicSlugs
      .map((s) => bySlug.get(s))
      .filter((t): t is TopicWithLessons => Boolean(t));
    catTopics.forEach((t) => used.add(t.slug));
    if (catTopics.length > 0) {
      result.push({ ...cat, topics: catTopics });
    }
  }

  const rest = topics.filter((t) => !used.has(t.slug));
  if (rest.length > 0) {
    result.push({ ...SONSTIGES, topics: rest });
  }
  return result;
}

/** Findet die Kategorie zu einem Slug (inkl. zugeordneter Themen). */
export function findCategory(
  slug: string,
  topics: TopicWithLessons[]
): CategoryWithTopics | null {
  return groupTopicsByCategory(topics).find((c) => c.slug === slug) ?? null;
}
