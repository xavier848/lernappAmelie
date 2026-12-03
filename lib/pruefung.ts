// Pruefungs-Training (Mama + Xavier, 2026-09-29).
//
// Amelie schreibt in der Schule Tests. Mama schickt die Blaetter, und der
// komplette Stoff darauf soll in der App geuebt werden - auf einer "extra
// Pruefungsplattform", die sie IMMER benutzen kann.
//
// Regel: Ein Thema, dessen Slug mit "pruefung-" beginnt, ist Pruefungsstoff.
// Ein Thema ist genau eine Pruefung - es koennen mehrere gleichzeitig anstehen
// (Xavier, 2026-11-04: Wahrnehmung, Textilien und Vitamine). Solche Themen
//  - erscheinen nicht in den Bereichen und nicht in "Für dich heute",
//    sondern nur im Pruefungs-Training: /pruefungstraining zeigt alle
//    Pruefungen als Karten, /pruefungstraining/<slug> eine Pruefung mit
//    ihren Lektionen und ihrem eigenen "Test üben" (nur Fragen dieser
//    Pruefung);
//  - sind vom Lernfluss (lib/lernfluss.ts) komplett ausgenommen: nie
//    gesperrt, keine Themen-Pause, und sie zaehlen auch nicht fuer die
//    Wiederholungspflicht der normalen Lektionen;
//  - sind in beliebiger Reihenfolge spielbar (keine 🔒-Kette).
// Ist eine Pruefung vorbei, reicht es, ihr Thema im Admin-Bereich auf
// "nicht veroeffentlicht" zu stellen - dann verschwindet ihre Karte (und ohne
// offene Pruefung die Kachel auf der Startseite). Soll der Stoff als normales
// Thema bleiben: Slug in EHEMALIGE_PRUEFUNGEN eintragen und dem Thema in
// lib/categories.ts einen Bereich geben.
// Eine neue Pruefung braucht keinen Code: neues Thema "pruefung-..." anlegen.

export const PRUEFUNG_PREFIX = "pruefung-";

/**
 * Pruefungen, die vorbei sind und als ganz normales Thema weiterlaufen (Xavier,
 * 2026-12-03: Vitamine "kann aus Pruefungstraining weg und bitte zu den
 * anderen Themen einfach dazu", "Und Textilien auch"). Der Slug bleibt, damit
 * Fortschritt, Versuche und Protokoll weiter passen. Das Thema braucht dann
 * einen Bereich in lib/categories.ts, sonst landet es in "Weitere Themen".
 */
export const EHEMALIGE_PRUEFUNGEN: ReadonlySet<string> = new Set([
  "pruefung-vitamine",
  "pruefung-textilien",
]);

/** Ist dieses Thema Pruefungsstoff (und damit vom Lernfluss ausgenommen)? */
export function istPruefungsThema(topicSlug: string | null | undefined): boolean {
  return (
    typeof topicSlug === "string" &&
    topicSlug.startsWith(PRUEFUNG_PREFIX) &&
    !EHEMALIGE_PRUEFUNGEN.has(topicSlug)
  );
}

/** Seite einer einzelnen Pruefung im Pruefungs-Training. */
export function pruefungsPfad(topicSlug: string): string {
  return `/pruefungstraining/${topicSlug}`;
}

/**
 * Kurzname einer Pruefung fuer die Startseiten-Kachel: alles vor dem ersten
 * Doppelpunkt, Komma oder "&" ("Textilien: Baumwolle, Leinen & Seide" ->
 * "Textilien").
 */
export function kurzName(titel: string): string {
  const kurz = titel.split(/[:,&]/)[0].trim();
  return kurz || titel.trim();
}

/** Teilt Themen in normale Themen und Pruefungs-Themen (Reihenfolge bleibt). */
export function trennePruefungsThemen<T extends { slug: string }>(
  topics: readonly T[],
): { normal: T[]; pruefung: T[] } {
  const normal: T[] = [];
  const pruefung: T[] = [];
  for (const topic of topics) {
    if (istPruefungsThema(topic.slug)) pruefung.push(topic);
    else normal.push(topic);
  }
  return { normal, pruefung };
}

export type TestUebung = {
  id: string;
  lessonId: string;
  type: string;
  data: unknown;
  /**
   * Wonach der Test die Fragen verteilt (Round-Robin). Fehlt sie, ist es die
   * Lektion. Bei einer Schulaufgabe ist es der Punkt vom Stoffzettel - so
   * kommt jeder Punkt in jedem Test dran, nicht nur die grossen Themen.
   */
  gruppe?: string;
};

export type UebungsStand = {
  correct: number;
  wrong: number;
  /** War die letzte Antwort richtig? Fehlt, wenn unbekannt. */
  lastCorrect?: boolean;
};

export type VersuchsStatistik = Map<string, UebungsStand>;

/** Standard-Laenge eines Probe-Tests im Pruefungs-Training. */
export const TEST_ANZAHL = 20;

/**
 * Baut die Statistik aus Einzel-Versuchen. `versuche` muss NEUESTE ZUERST
 * sortiert sein (so liefert sie fetchAttemptsForExercises): Der erste
 * Versuch je Uebung ist dann ihre letzte Antwort.
 */
export function baueVersuchsStatistik(
  versuche: readonly { exercise_id: string; correct: boolean }[],
): VersuchsStatistik {
  const stats: VersuchsStatistik = new Map();
  for (const v of versuche) {
    const eintrag = stats.get(v.exercise_id);
    if (eintrag) {
      if (v.correct) eintrag.correct += 1;
      else eintrag.wrong += 1;
    } else {
      stats.set(v.exercise_id, {
        correct: v.correct ? 1 : 0,
        wrong: v.correct ? 0 : 1,
        lastCorrect: v.correct,
      });
    }
  }
  return stats;
}

/** Sitzt diese Uebung? = die letzte Antwort war richtig. */
export function istSicher(stats: VersuchsStatistik, exerciseId: string): boolean {
  const entry = stats.get(exerciseId);
  if (!entry || entry.correct + entry.wrong === 0) return false;
  if (entry.lastCorrect !== undefined) return entry.lastCorrect;
  return entry.wrong === 0;
}

/**
 * Wie dringend sollte diese Uebung in den naechsten Test? Hoeher = eher.
 * Noch nie beantwortet = 3 (alles muss einmal drankommen), zuletzt falsch =
 * 2 + Fehlerquote, frueher mal falsch = 1 + Fehlerquote, immer richtig = 0.
 */
export function testPrioritaet(stats: VersuchsStatistik, exerciseId: string): number {
  const entry = stats.get(exerciseId);
  if (!entry || entry.correct + entry.wrong === 0) return 3;
  if (entry.wrong === 0) return 0;
  const quote = entry.wrong / (entry.correct + entry.wrong);
  return istSicher(stats, exerciseId) ? 1 + quote : 2 + quote;
}

/**
 * Stellt einen Probe-Test zusammen: `anzahl` Uebungen, verteilt ueber alle
 * Lektionen (Round-Robin; mit `gruppe` ueber die Gruppen), innerhalb jeder
 * Lektion zuerst das, was noch nie oder zuletzt oft falsch beantwortet wurde. So kommt ueber mehrere Tests
 * hinweg der ganze Stoff dran. Das Ergebnis ist gemischt, damit nicht alle
 * Fragen einer Lektion hintereinander stehen. `rand` ist fuer Tests injizierbar.
 */
export function waehleTestUebungen(
  uebungen: readonly TestUebung[],
  stats: VersuchsStatistik,
  anzahl: number,
  rand: () => number = Math.random,
): TestUebung[] {
  if (anzahl <= 0 || uebungen.length === 0) return [];

  // Zufallswert je Uebung einmal ziehen, damit die Sortierung stabil bleibt.
  const zufall = new Map<string, number>();
  for (const u of uebungen) zufall.set(u.id, rand());

  const proLektion = new Map<string, TestUebung[]>();
  for (const u of uebungen) {
    const schluessel = u.gruppe ?? u.lessonId;
    const liste = proLektion.get(schluessel);
    if (liste) liste.push(u);
    else proLektion.set(schluessel, [u]);
  }
  const gruppen = mische([...proLektion.values()], rand).map((liste) =>
    [...liste].sort(
      (a, b) =>
        testPrioritaet(stats, b.id) - testPrioritaet(stats, a.id) ||
        (zufall.get(a.id) ?? 0) - (zufall.get(b.id) ?? 0),
    ),
  );

  const gewaehlt: TestUebung[] = [];
  for (let runde = 0; gewaehlt.length < anzahl; runde++) {
    let nochWasDa = false;
    for (const gruppe of gruppen) {
      if (gewaehlt.length >= anzahl) break;
      const naechste = gruppe[runde];
      if (naechste) {
        gewaehlt.push(naechste);
        nochWasDa = true;
      }
    }
    if (!nochWasDa) break;
  }
  return mische(gewaehlt, rand);
}

/** Fisher-Yates (Kopie, veraendert die Eingabe nicht). */
function mische<T>(items: readonly T[], rand: () => number): T[] {
  const kopie = [...items];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

// ---------------------------------------------------------------------------
// Schulaufgaben (Mama, 2026-12-03: "Ich schicke dir einfach noch einmal die
// Bilder und hoffe, dass das Programm die entsprechenden Inhalte wiederfindet
// und fuer die naechste Schulaufgabe zusammenstellen kann.")
//
// Eine Schulaufgabe buendelt Lektionen, die es schon gibt, nach dem
// Stoffzettel der Lehrerin. Nichts wird kopiert: Fortschritt und Antworten aus
// den normalen Themen zaehlen mit. Sie steht im Pruefungs-Training als eigene
// Karte, bis einschliesslich zum Tag der Schulaufgabe, danach verschwindet sie
// von selbst. "Test üben" mischt Fragen aus allen Punkten des Stoffzettels;
// vor jeder Frage steht klein der Kontext, damit gemischte Fragen eindeutig
// bleiben (Jugendliche oder Erwachsene, Arbeitsvertrag oder BBiG).
// Eine neue Schulaufgabe = ein neuer Eintrag in SCHULAUFGABEN, kein neues
// Thema. Die Lektionen bleiben in ihren Bereichen (mit Lernfluss).
// ---------------------------------------------------------------------------

/** Ein Punkt vom Stoffzettel und die Lektionen, die ihn abdecken. */
export type SchulaufgabenStoff = {
  /** Wie der Punkt auf der Seite steht (Worte des Stoffzettels). */
  titel: string;
  /** Ganze Themen (alle ihre Lektionen, nach sort) … */
  themen?: readonly string[];
  /** … und/oder einzelne Lektionen (Slugs). */
  lektionen?: readonly string[];
  /**
   * Steht im Test klein vor jeder Frage dieses Punktes. Kurz (hoechstens 60
   * Zeichen), ohne Doppelpunkt und ohne Satzende - sonst erkennt
   * lib/prompt-format.ts ihn nicht als Vorspann.
   */
  kontext: string;
  /** Wohin der Punkt auf der Seite fuehrt (Thema oder Bereich). */
  link: string;
};

export type Schulaufgabe = {
  /** Adresse: /pruefungstraining/<slug>. Darf kein Themen-Slug sein. */
  slug: string;
  /** Fach, z. B. "Politik und Gesellschaft". */
  titel: string;
  icon: string;
  /** Tag der Schulaufgabe (JJJJ-MM-TT, Berliner Zeit). */
  datum: string;
  stoff: readonly SchulaufgabenStoff[];
};

export const SCHULAUFGABEN: readonly Schulaufgabe[] = [
  {
    // Stoffzettel EUV26 "Stoff für unsere Politikschulaufgabe am 15. Dezember"
    // (Mama, 2026-12-01 und 2026-12-03), dazu der handgeschriebene Zettel zur
    // Schulaufgabe, den Mama mitgeschickt hat (berufliche
    // Entwicklungsmöglichkeiten). Nicht auf den Zetteln und deshalb
    // nicht im Test: Freie Berufswahl, Schwerbehinderte Arbeitnehmer,
    // Ausbildungsvertrag und Kuendigung (BBiG Lektion 3). Die Lektionen
    // bleiben in ihren Bereichen.
    slug: "schulaufgabe-pug-15-12",
    titel: "Politik und Gesellschaft",
    icon: "🏛️",
    datum: "2026-12-15",
    stoff: [
      {
        titel: "Vier Gründe für eine Ausbildung",
        lektionen: ["ausbildung-01-gruende"],
        kontext: "Ausbildung",
        link: "/thema/ausbildung",
      },
      {
        titel: "Je zwei Vor- und Nachteile der dualen und der schulischen Ausbildung",
        lektionen: ["ausbildung-03-dual-und-schulisch"],
        kontext: "Ausbildung",
        link: "/thema/ausbildung",
      },
      {
        titel: "BBiG: Was regelt es? Und die Ausbildungsordnung",
        lektionen: [
          "berufsbildungsgesetz-01-was-regelt-das-bbig",
          "berufsbildungsgesetz-02-ausbildungsordnung",
        ],
        kontext: "BBiG",
        link: "/thema/berufsbildungsgesetz",
      },
      {
        titel: "Unterschied Fortbildung und Weiterbildung",
        lektionen: ["fortbildung-weiterbildung-01-unterschied"],
        kontext: "Fortbildung und Weiterbildung",
        link: "/thema/fortbildung-weiterbildung",
      },
      {
        // Nicht auf dem Stoffzettel der Klasse, aber auf dem handgeschriebenen
        // Zettel zur Schulaufgabe (Mama, 2026-12-03): "berufliche
        // Entwicklungsmöglichkeiten".
        titel: "Berufliche Entwicklungsmöglichkeiten",
        lektionen: ["fortbildung-weiterbildung-02-entwicklungsmoeglichkeiten"],
        kontext: "Berufliche Entwicklung",
        link: "/thema/fortbildung-weiterbildung",
      },
      {
        titel: "Arbeitsvertrag: mindestens 5 Mindestinhalte nennen und erkennen",
        themen: ["arbeitsvertrag", "arbeitsvertrag-ueben"],
        kontext: "Arbeitsvertrag",
        link: "/thema/arbeitsvertrag",
      },
      {
        titel: "Pflichten von Arbeitnehmer und Arbeitgeber",
        themen: ["pflichten-arbeitsvertrag"],
        kontext: "Pflichten im Arbeitsvertrag",
        link: "/thema/pflichten-arbeitsvertrag",
      },
      {
        titel: "Schutzgesetze: Arbeitszeit, Mutterschutz, Lohn bei Krankheit, Urlaub",
        themen: [
          "arbeitszeitgesetz",
          "mutterschutzgesetz",
          "entgeltfortzahlungsgesetz",
          "bundesurlaubsgesetz",
        ],
        lektionen: ["schutzgesetze-wiederholen-02-kleine-pruefung"],
        kontext: "Schutzgesetze für Erwachsene",
        link: "/bereich/schutzgesetze",
      },
      {
        titel: "Jugendarbeitsschutzgesetz",
        themen: ["jugendarbeitsschutz"],
        kontext: "Jugendarbeitsschutzgesetz, für Jugendliche",
        link: "/thema/jugendarbeitsschutz",
      },
    ],
  },
];

/** Schulaufgaben, die noch anstehen (der Tag selbst zaehlt mit), nach Datum. */
export function anstehendeSchulaufgaben(
  heute: string,
  liste: readonly Schulaufgabe[] = SCHULAUFGABEN,
): Schulaufgabe[] {
  return liste
    .filter((s) => s.datum >= heute)
    .sort((a, b) => a.datum.localeCompare(b.datum));
}

/** Die Schulaufgabe zu einer Adresse - auch eine, die schon vorbei ist. */
export function findeSchulaufgabe(
  slug: string,
  liste: readonly Schulaufgabe[] = SCHULAUFGABEN,
): Schulaufgabe | null {
  return liste.find((s) => s.slug === slug) ?? null;
}

export type StoffMitLektionen<L> = { stoff: SchulaufgabenStoff; lektionen: L[] };

/**
 * Ordnet jedem Punkt vom Stoffzettel seine Lektionen zu: zuerst die ganzen
 * Themen (in der angegebenen Reihenfolge, darin nach sort), dann die
 * einzelnen Lektionen. Was nicht (mehr) veroeffentlicht ist, fehlt einfach.
 */
export function stoffLektionen<L extends { slug: string; sort: number }>(
  schulaufgabe: Schulaufgabe,
  themen: readonly { slug: string; lessons: readonly L[] }[],
): StoffMitLektionen<L>[] {
  const themaNachSlug = new Map(themen.map((t) => [t.slug, t] as const));
  const lektionNachSlug = new Map(
    themen.flatMap((t) => t.lessons.map((l) => [l.slug, l] as const)),
  );
  return schulaufgabe.stoff.map((stoff) => {
    const lektionen: L[] = [];
    for (const slug of stoff.themen ?? []) {
      const thema = themaNachSlug.get(slug);
      if (thema) lektionen.push(...[...thema.lessons].sort((a, b) => a.sort - b.sort));
    }
    for (const slug of stoff.lektionen ?? []) {
      const lektion = lektionNachSlug.get(slug);
      if (lektion && !lektionen.includes(lektion)) lektionen.push(lektion);
    }
    return { stoff, lektionen };
  });
}

/**
 * Setzt den Kontext als kurzen Vorspann vor die Frage ("Kontext: Frage").
 * Die Aufgaben-Anzeige (lib/prompt-format.ts) zeigt ihn klein und gedaempft
 * ueber der Frage, das Vorlesen liest ihn mit. Die Uebung in der Datenbank
 * bleibt unveraendert.
 */
export function mitKontext(data: unknown, kontext: string): unknown {
  if (data === null || typeof data !== "object") return data;
  const prompt = (data as { prompt?: unknown }).prompt;
  if (typeof prompt !== "string") return data;
  return { ...data, prompt: `${kontext}: ${prompt}` };
}

/** Ganze Tage von `heute` bis `datum` (beide JJJJ-MM-TT); 0 = heute. */
export function tageBis(datum: string, heute: string): number {
  const tag = (s: string) => {
    const [j, m, t] = s.split("-").map(Number);
    return Date.UTC(j, m - 1, t);
  };
  return Math.round((tag(datum) - tag(heute)) / 86_400_000);
}

/** "Dienstag, 15.12." - Tag der Schulaufgabe fuer die Anzeige. */
export function schulaufgabenTag(datum: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${datum}T12:00:00Z`));
}

/** "heute", "morgen", "in 12 Tagen" (fuer die Karte im Pruefungs-Training). */
export function wannText(datum: string, heute: string): string {
  const tage = tageBis(datum, heute);
  if (tage <= 0) return "heute";
  if (tage === 1) return "morgen";
  return `in ${tage} Tagen`;
}
