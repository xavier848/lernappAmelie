"use client";

// Startseite: statt eines langen Lernpfads gibt es jetzt
// - "Für dich heute": max. 3 Tages-Vorschlaege (lib/suggestions.ts),
// - den Ueben-Button,
// - "Alle Themen" als 2-Spalten-Grid (Details unter /thema/[slug]).
// Laedt Pfad + Fortschritt + Lerntage + Versuchs-Statistik und reicht
// gepufferte Offline-Schreibvorgaenge nach (flushPendingWrites).
import { useEffect, useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/ui/AppHeader";
import { Mascot } from "@/components/ui/Mascot";
import { MamaStatsLink } from "@/components/ui/MamaStatsLink";
import { Button } from "@/components/ui/Button";
import {
  berlinDateOf,
  berlinToday,
  fetchAttemptStatsWithLessons,
  fetchDailyActivity,
  fetchFeeds,
  fetchLernEreignisse,
  fetchPath,
  fetchProgress,
  flushPendingWrites,
} from "@/lib/data";
import { buildDueList } from "@/lib/spaced";
import { getDeviceId, getProfile } from "@/lib/device";
import { computeStreak } from "@/lib/streak";
import {
  berechneLernstand,
  naechsterSchrittText,
  themaGesperrtFuer,
  type LernEreignis,
  type Lernstand,
} from "@/lib/lernfluss";
import {
  buildSuggestions,
  type Suggestion,
  type SuggestionKind,
} from "@/lib/suggestions";
import type { PathLessonRow, ProgressRow, TopicWithLessons } from "@/lib/types";
import { groupTopicsByCategory } from "@/lib/categories";
import {
  anstehendeSchulaufgaben,
  kurzName,
  stoffLektionen,
  trennePruefungsThemen,
} from "@/lib/pruefung";
import { CategoryCard } from "@/components/path/CategoryCard";
import { PonyMeadow } from "@/components/ui/PonyMeadow";

type StartData = {
  topics: TopicWithLessons[];
  progress: ProgressRow[];
  activity: { day: string; xp: number }[];
  attemptStats: Map<string, { correct: number; wrong: number }>;
  exerciseToLesson: Map<string, string>;
  feeds: ("karotte" | "heu" | "apfel")[];
  dueCount: number;
  /**
   * Lernfluss-Steuerung (lib/lernfluss.ts): was ist als Naechstes dran,
   * welche Themen machen gerade Pause. null = keine Steuerung (Mama-Modus).
   */
  lernstand: Lernstand | null;
};

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | ({ status: "ready" } & StartData);

/** Laedt alle Daten fuer die Startseite (und reicht Offline-Writes nach). */
async function loadStartData(): Promise<StartData> {
  // Nachreichen gepufferter Schreibvorgaenge NICHT abwarten: supabase-js
  // kennt kein Zeitlimit, bei wackligem Funk haengt die Startseite sonst im
  // Ladezustand, bevor ueberhaupt eine Leseabfrage gestartet wurde. Das
  // Nachreichen laeuft nebenher (siehe useEffect weiter unten).
  const deviceId = getDeviceId();
  // Mama liest nur Inhalte gegen - fuer sie gilt die Lernfluss-Steuerung
  // nicht, deshalb wird das Ereignis-Protokoll gar nicht erst geladen.
  const istMama = getProfile() === "mama";
  const ereignissePromise: Promise<LernEreignis[]> = istMama
    ? Promise.resolve([])
    : fetchLernEreignisse(deviceId);
  const [topics, progress, activity, attempts, feeds, ereignisse] =
    await Promise.all([
      fetchPath(),
      fetchProgress(deviceId),
      fetchDailyActivity(deviceId),
      fetchAttemptStatsWithLessons(deviceId),
      fetchFeeds(deviceId, berlinToday()),
      ereignissePromise,
    ]);
  return {
    topics,
    progress,
    activity,
    attemptStats: attempts.stats,
    exerciseToLesson: attempts.exerciseToLesson,
    feeds,
    // Aus denselben Zeilen berechnet – frueher war das eine zweite,
    // inhaltlich identische Abfrage derselben Tabelle.
    dueCount: buildDueList(attempts.attempts, berlinToday()).length,
    lernstand: istMama ? null : berechneLernstand(ereignisse),
  };
}

/** Ladezustand: pulsierende Platzhalter fuer Karten und Themen-Grid. */
function StartSkeleton() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-6" aria-label="Lädt…">
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-locked" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-locked" />
        ))}
      </div>
    </div>
  );
}

// Akzent je Vorschlags-Art: freundlich, nie alarmierend (kein Rot).
// label = KURZE Zeile auf der Karte (der lange Grund machte die Startseite
// zu voll); der volle Grund bleibt im aria-label fuer Screenreader.
const KIND_STYLES: Record<
  SuggestionKind,
  { emoji: string; label: string; card: string }
> = {
  wiederholen: {
    emoji: "🔁",
    label: "Nochmal üben",
    card: "border-warning bg-warning-light",
  },
  neues: {
    emoji: "✨",
    label: "Etwas Neues",
    card: "border-primary bg-primary-light",
  },
  weitermachen: {
    emoji: "🎯",
    label: "Weitermachen",
    card: "border-locked bg-white",
  },
};

/**
 * Kleine Kachel fuer die Reihe "Wiederholen & Prüfen" (drei nebeneinander,
 * iPhone 13 mini): Icon, Titel, kurzer Text. Ganze Flaeche tappbar.
 */
function SchnellKachel({
  href,
  icon,
  titel,
  text,
}: {
  href: string;
  icon: string;
  titel: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`${titel}: ${text}`}
      className="flex min-h-24 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-b-4 border-locked bg-white px-1.5 py-2.5 text-center select-none active:translate-y-0.5 active:border-b-2"
    >
      <span className="text-2xl" aria-hidden>
        {icon}
      </span>
      <span className="text-sm leading-tight font-bold text-ink" aria-hidden>
        {titel}
      </span>
      <span className="text-xs leading-tight font-semibold text-ink/70" aria-hidden>
        {text}
      </span>
    </Link>
  );
}

/** Eine kompakte Vorschlags-Karte: ganze Flaeche tappbar, fuehrt zur Lektion. */
function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const style = KIND_STYLES[suggestion.kind];
  return (
    <Link
      href={`/lektion/${suggestion.lessonSlug}`}
      aria-label={`${suggestion.lessonTitle} – ${suggestion.grund}`}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-b-4 p-2.5 select-none active:translate-y-0.5 active:border-b-2 ${style.card}`}
    >
      <span className="text-2xl" aria-hidden>
        {suggestion.topicIcon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="truncate font-bold text-ink">
          {suggestion.lessonTitle}
        </span>
        <span className="text-sm text-ink/70">
          <span aria-hidden>{style.emoji} </span>
          {style.label}
        </span>
      </span>
      <span className="text-xl text-primary-dark" aria-hidden>
        ▶
      </span>
    </Link>
  );
}

/** Grosse Ueben-Karte: erscheint, wenn es keine Vorschlaege gibt. */
function BigPracticeCard() {
  return (
    <Link
      href="/wiederholen"
      aria-label="Üben – Wiederholen und gemischt üben"
      className="flex min-h-24 w-full items-center justify-center gap-3 rounded-2xl border-b-4 border-primary-dark bg-primary p-4 select-none active:translate-y-1 active:border-b-0"
    >
      <span className="text-4xl" aria-hidden>
        🔁
      </span>
      <span className="flex flex-col text-left text-white">
        <span className="text-lg font-bold">Üben</span>
        <span className="text-sm font-semibold opacity-90">
          Wiederholen &amp; gemischt üben
        </span>
      </span>
    </Link>
  );
}

/**
 * Pruefungs-Training (lib/pruefung.ts): steht ganz oben und AUSSERHALB von
 * allem, was der Lernfluss ausblendet oder ausgraut. Amelie kommt immer hin -
 * auch wenn gerade Wiederholungen dran sind oder ein Thema Pause macht.
 */
function PruefungsKarte({
  themen,
  schulaufgaben,
  erledigt,
}: {
  themen: TopicWithLessons[];
  /** Anstehende Schulaufgaben (lib/pruefung.ts) mit ihren Lektionen. */
  schulaufgaben: { titel: string; lektionen: PathLessonRow[] }[];
  erledigt: Set<string>;
}) {
  const lektionen = [
    ...new Map(
      [...themen.flatMap((t) => t.lessons), ...schulaufgaben.flatMap((s) => s.lektionen)].map(
        (l) => [l.id, l] as const,
      ),
    ).values(),
  ];
  const geschafft = lektionen.filter((l) => erledigt.has(l.id)).length;
  // Mehrere Pruefungen: alle mit Kurznamen ("Wahrnehmung · Politik und
  // Gesellschaft").
  const namen = [
    ...themen.map((t) => ({ lang: t.title, kurz: kurzName(t.title) })),
    ...schulaufgaben.map((s) => ({ lang: s.titel, kurz: s.titel })),
  ];
  const titel =
    namen.length === 1 ? namen[0].lang : namen.map((n) => n.kurz).join(" · ");
  return (
    <Link
      href="/pruefungstraining"
      aria-label={`Prüfungs-Training: ${titel}. ${geschafft} von ${lektionen.length} Lektionen geschafft. Immer frei.`}
      className="mt-3 flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-primary bg-primary-light px-3 py-2.5 select-none active:translate-y-0.5 active:border-b-2"
    >
      <span className="text-3xl" aria-hidden>
        🎯
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="text-lg font-extrabold text-ink">
          Prüfungs-Training
        </span>
        <span className="truncate text-sm font-semibold text-ink/80">{titel}</span>
        <span className="text-sm font-semibold text-primary-dark">
          {geschafft} von {lektionen.length} Lektionen · immer frei
        </span>
      </span>
      <span className="text-xl text-primary-dark" aria-hidden>
        ▶
      </span>
    </Link>
  );
}

/**
 * Lernfluss-Anzeige (lib/lernfluss.ts): sagt in einem Satz, was jetzt dran
 * ist. Sind Wiederholungen faellig, wird daraus eine deutliche Aufforderung
 * mit grossem Knopf - neue Lektionen sind dann gesperrt.
 */
function LernflussKarte({ stand }: { stand: Lernstand }) {
  if (!stand.wiederholungFaellig) {
    return (
      <p className="mt-3 flex min-h-10 items-center gap-2 rounded-2xl border-2 border-locked bg-white px-3 py-1.5 text-sm leading-snug font-semibold text-ink/70">
        <span aria-hidden>🎯</span>
        {naechsterSchrittText(stand)}
      </p>
    );
  }
  return (
    <section
      aria-label="Jetzt sind Wiederholungen dran"
      className="mt-4 rounded-2xl border-2 border-b-4 border-primary bg-primary-light p-4"
    >
      <h2 className="text-lg font-extrabold text-ink">
        <span aria-hidden>🔁 </span>Jetzt sind Wiederholungen dran
      </h2>
      <p className="mt-1 text-sm text-ink/70">{naechsterSchrittText(stand)}</p>
      <p className="mt-1 text-sm text-ink/70">
        Danach gibt es wieder neue Lektionen.
      </p>
      <Link
        href="/faellig"
        className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-primary-strong-edge bg-primary-strong px-4 text-lg font-bold text-white select-none active:translate-y-1 active:border-b-0"
      >
        <span aria-hidden>🔁</span> Wiederholen
      </Link>
    </section>
  );
}

export default function StartPage() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await loadStartData();
        if (!cancelled) setState({ status: "ready", ...data });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Offline gepufferte Ergebnisse nebenher nachreichen – ohne das Anzeigen
  // der Startseite aufzuhalten. Wurde wirklich etwas nachgereicht, einmal neu
  // laden, damit XP, Streak und Pferdeaepfel den frischen Stand zeigen.
  useEffect(() => {
    let cancelled = false;
    flushPendingWrites()
      .then((nachgereicht) => {
        if (nachgereicht && !cancelled) setReloadKey((k) => k + 1);
      })
      .catch(() => {
        // Bleibt in der Warteschlange, naechster Start versucht es erneut.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <AppHeader streak={0} xp={0} />
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <StartSkeleton />
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 px-4 py-10">
        <Mascot
          mood="neutral"
          message="Gerade klappt es nicht. Versuch es später nochmal."
        />
        <Button
          onClick={() => {
            setState({ status: "loading" });
            setReloadKey((key) => key + 1);
          }}
          size="lg"
        >
          Nochmal versuchen
        </Button>
        {/* Das Pruefungs-Training braucht das Lernfluss-Protokoll nicht -
            es kann also auch dann noch gehen, wenn die Startseite scheitert. */}
        <Link
          href="/pruefungstraining"
          className="flex min-h-12 items-center gap-2 rounded-2xl px-4 text-base font-bold text-primary-dark"
        >
          <span aria-hidden>🎯</span> Zum Prüfungs-Training
        </Link>
      </div>
    );
  }

  // XP-Quelle: daily_activity (zaehlt auch Ueben-Runden und Wiederholungen).
  const totalXp = state.activity.reduce((sum, row) => sum + row.xp, 0);
  const streak = computeStreak(state.activity.map((row) => row.day), berlinToday());

  // Tagesgruss: merkt, ob heute schon geuebt wurde.
  const learnedToday = state.activity.some((row) => row.day === berlinToday());
  const greeting = learnedToday
    ? "Stark! Du hast heute schon geübt. 💪"
    : streak > 0
      ? `Hallo Amelie! Dein ${streak}-Tage-Feuer wartet. 🔥`
      : "Hallo Amelie! Schön, dass du da bist.";

  // Ponyweide: jede Nacht liegen 3 Pferdeäpfel. Jede HEUTE abgeschlossene
  // (verschiedene) Lektion räumt einen weg → apples = 3 − heutige Lektionen.
  const today = berlinToday();
  const lessonsToday = new Set(
    state.progress
      .filter((row) => row.completed_at && berlinDateOf(row.completed_at) === today)
      .map((row) => row.lesson_id)
  ).size;
  const meadowApples = Math.max(0, 3 - lessonsToday);

  const completedLessonIds = new Set(
    state.progress.map((row) => row.lesson_id)
  );
  // Pruefungs-Themen haben ihre eigene Kachel (und Seite) - in "Für dich
  // heute" und in den Bereichen tauchen sie nicht auf.
  const { normal: normaleThemen, pruefung: pruefungsThemen } =
    trennePruefungsThemen(state.topics);
  const aktivePruefungen = pruefungsThemen.filter((t) => t.lessons.length > 0);
  // Schulaufgaben buendeln Lektionen aus normalen Themen (lib/pruefung.ts).
  const schulaufgaben = anstehendeSchulaufgaben(berlinToday())
    .map((sa) => ({
      titel: sa.titel,
      lektionen: stoffLektionen(sa, state.topics).flatMap((s) => s.lektionen),
    }))
    .filter((sa) => sa.lektionen.length > 0);
  const suggestions = buildSuggestions({
    topics: normaleThemen,
    progress: state.progress,
    attemptStats: state.attemptStats,
    exerciseToLesson: state.exerciseToLesson,
    todaySeed: berlinToday(),
  });

  // Lernfluss (lib/lernfluss.ts). Im Mama-Modus ist stand === null: dann
  // wird nichts gesteuert und nichts gesperrt.
  const stand = state.lernstand;
  const wiederholungFaellig = stand?.wiederholungFaellig ?? false;
  /** Rest bis zur Freigabe fuer ein Thema (0 = frei, auch ohne Steuerung). */
  const pauseFuer = (topicSlug: string) =>
    stand ? themaGesperrtFuer(stand, topicSlug) : 0;
  // Vorschlaege aus pausierten Themen ausblenden - sonst wuerde die
  // Startseite genau in das Thema schicken, das gerade Pause macht.
  // Suggestion kennt nur den Themen-Titel, deshalb der Umweg ueber die Titel.
  const slugNachTitel = new Map(state.topics.map((t) => [t.title, t.slug]));
  const offeneVorschlaege = suggestions.filter((s) => {
    const slug = slugNachTitel.get(s.topicTitle);
    return !slug || pauseFuer(slug) === 0;
  });

  // App-Shell: Kopfleiste liegt AUSSERHALB des Scroll-Bereichs und kann
  // deshalb nie mitscrollen oder vom iOS-Gummiband verschoben werden.
  // Nur der Bereich darunter scrollt.
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <AppHeader streak={streak} xp={totalXp} />

      <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain">
      <div className="mx-auto w-full max-w-md px-4 pt-6 pb-8">
        {/* Ponyweide: Pony schlendert über die Wiese, Pferdeäpfel je nach
            "wie lange nicht geübt" - sauber machen = eine Lektion machen. */}
        <PonyMeadow
          message={greeting}
          apples={meadowApples}
          feeds={state.feeds}
        />

        {/* Nur im Mama-Modus: Link zu Amelies Fortschritts-Statistik. */}
        <MamaStatsLink />

        {/* Pruefungs-Training: immer sichtbar, nie ausgegraut. */}
        {(aktivePruefungen.length > 0 || schulaufgaben.length > 0) && (
          <PruefungsKarte
            themen={aktivePruefungen}
            schulaufgaben={schulaufgaben}
            erledigt={completedLessonIds}
          />
        )}

        {/* Was jetzt dran ist (Lernfluss). Im Mama-Modus nicht sichtbar. */}
        {stand && <LernflussKarte stand={stand} />}

        {/* Fuer dich heute: GENAU EIN Vorschlag (die wichtigste Lektion),
            darunter eine schlanke Ueben-Zeile. Bewusst einfach gehalten -
            vier grosse Kaesten uebereinander waren zu voll.
            Sind Wiederholungen faellig, faellt der Abschnitt weg - die
            Wiederholungs-Karte oben ist dann der einzige Weg. */}
        {!wiederholungFaellig && (
          <section aria-label="Für dich heute" className="pt-5">
            <h2 className="mb-2 text-lg font-extrabold text-ink">
              Für dich heute <span aria-hidden>✨</span>
            </h2>
            {offeneVorschlaege.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                <SuggestionCard suggestion={offeneVorschlaege[0]} />
                {state.progress.length > 0 && (
                  <Link
                    href="/wiederholen"
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-primary bg-white px-3 text-base font-bold text-primary-dark select-none active:translate-y-0.5"
                  >
                    <span aria-hidden>🔁</span> Üben &amp; Fehler wiederholen
                  </Link>
                )}
              </div>
            ) : (
              <BigPracticeCard />
            )}
          </section>
        )}

        {/* Wiederholen, Probe-Pruefung und Vokabeltrainer als EINE Reihe aus
            drei Kacheln (iPhone 13 mini, Xavier 2026-12-03: das Wichtige auf
            einen Blick). Wiederholen und Probe-Pruefung erst, wenn Amelie
            schon mindestens eine Lektion gemacht hat. Die Vokabel-Kachel ist
            immer da (Mama, 2026-11-27): nie gesperrt, schreibt nichts in die
            Datenbank - auch ohne Fortschritt (z. B. Mamas Pruef-Profil). */}
        <section aria-label="Wiederholen und Prüfen" className="pt-6">
          <h2 className="mb-2 text-lg font-extrabold text-ink">
            {state.progress.length > 0 ? "Wiederholen & Prüfen" : "Üben"}
          </h2>
          <div
            className={`grid gap-2.5 ${
              state.progress.length > 0 ? "grid-cols-3" : "grid-cols-1"
            }`}
          >
            {state.progress.length > 0 && (
              <>
                <SchnellKachel
                  href="/faellig"
                  icon="🧠"
                  titel="Wiederholen"
                  text={
                    state.dueCount > 0
                      ? `${state.dueCount} ${state.dueCount === 1 ? "Übung" : "Übungen"} dran`
                      : "nichts fällig 👍"
                  }
                />
                <SchnellKachel
                  href="/pruefung"
                  icon="📝"
                  titel="Probe-Prüfung"
                  text="Teste dich"
                />
              </>
            )}
            <SchnellKachel
              href="/vokabeln"
              icon="🃏"
              titel="Vokabeln üben"
              text="Karteikarten"
            />
          </div>
        </section>

        {/* Bereiche ("Uebermappen"): buendeln die vielen Themen in wenige
            grosse Gruppen. Antippen fuehrt zu /bereich/[slug] mit den Themen. */}
        <section aria-label="Bereiche" className="pt-6">
          <h2 className="mb-3 text-lg font-extrabold text-ink">Bereiche</h2>
          {wiederholungFaellig && (
            <p className="mb-3 text-sm font-semibold text-ink/60">
              Neue Lektionen gibt es nach den Wiederholungen.
            </p>
          )}
          {state.topics.length === 0 ? (
            <p className="text-sm text-ink/60">
              Hier kommen bald neue Themen.
            </p>
          ) : (
            <div
              className={`grid grid-cols-2 gap-2.5 ${
                wiederholungFaellig ? "pointer-events-none opacity-50" : ""
              }`}
            >
              {groupTopicsByCategory(state.topics).map((category) => {
                // Ein Bereich buendelt mehrere Themen: er macht nur dann
                // Pause, wenn ALLE seine Themen pausiert sind. Angezeigt
                // wird der kuerzeste Rest - so lange dauert es mindestens.
                const reste = category.topics.map((t) => pauseFuer(t.slug));
                const allePausiert =
                  reste.length > 0 && reste.every((rest) => rest > 0);
                const rest = allePausiert ? Math.min(...reste) : 0;
                return (
                  <div
                    key={category.slug}
                    className={`flex flex-col ${
                      allePausiert ? "pointer-events-none opacity-50" : ""
                    }`}
                  >
                    <CategoryCard
                      category={category}
                      completedLessonIds={completedLessonIds}
                    />
                    {allePausiert && (
                      <p className="mt-1 px-1 text-xs font-semibold text-ink/70">
                        Pause – noch {rest}{" "}
                        {rest === 1 ? "Lektion" : "Lektionen"}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <footer className="mt-auto flex flex-col items-center gap-1 px-4 pt-4 pb-10">
        <Link
          href="/profil"
          className="flex min-h-12 items-center gap-2 rounded-2xl px-4 text-base font-bold text-primary-dark"
        >
          Mein Profil 🏅
        </Link>
        <Link
          href="/credits"
          className="flex min-h-12 items-center px-4 text-sm text-ink/60"
        >
          Danke &amp; Lizenzen
        </Link>
      </footer>
      </div>
    </div>
  );
}
