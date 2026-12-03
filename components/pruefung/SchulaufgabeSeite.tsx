"use client";

// Eine Schulaufgabe im Pruefungs-Training: /pruefungstraining/<slug>
// (Mama, 2026-12-03: "hoffe, dass das Programm die entsprechenden Inhalte
// wiederfindet und fuer die naechste Schulaufgabe zusammenstellen kann").
//
// Anders als eine Pruefung (Thema "pruefung-...") hat eine Schulaufgabe keine
// eigenen Lektionen: Sie buendelt vorhandene Lektionen nach dem Stoffzettel
// der Lehrerin (lib/pruefung.ts, SCHULAUFGABEN). Die Seite zeigt
//  - "Test üben": 20 gemischte Fragen aus dem ganzen Stoff, jeder Punkt vom
//    Stoffzettel kommt dran, zuerst was noch nicht sitzt. Vor jeder Frage
//    steht klein, wozu sie gehoert (z. B. "Jugendarbeitsschutzgesetz, für
//    Jugendliche"), danach "Fehler üben";
//  - "Das kommt dran": die Punkte vom Stoffzettel mit Fortschritt. Ein Tipp
//    fuehrt in das Thema bzw. den Bereich - dort gilt der normale Lernfluss.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Mascot } from "@/components/ui/Mascot";
import { ExamPlayer, type ExamResult } from "@/components/player/ExamPlayer";
import { LessonPlayer } from "@/components/player/LessonPlayer";
import {
  berlinToday,
  bumpDailyActivity,
  fetchAttemptsForExercises,
  fetchExercisesForLessons,
  fetchPath,
  fetchProgress,
} from "@/lib/data";
import { getDeviceId } from "@/lib/device";
import {
  TEST_ANZAHL,
  baueVersuchsStatistik,
  istSicher,
  mitKontext,
  schulaufgabenTag,
  stoffLektionen,
  waehleTestUebungen,
  wannText,
  type Schulaufgabe,
  type StoffMitLektionen,
  type TestUebung,
  type VersuchsStatistik,
} from "@/lib/pruefung";
import type { PathLessonRow } from "@/lib/types";

type Punkt = StoffMitLektionen<PathLessonRow> & {
  /** Lektionen dieses Punktes, die Amelie schon geschafft hat. */
  geschafft: number;
  fragen: number;
  sicher: number;
};

type Daten = {
  punkte: Punkt[];
  /** Alle Fragen der Schulaufgabe, mit Kontext-Vorspann und Gruppe = Punkt. */
  uebungen: TestUebung[];
  stats: VersuchsStatistik;
  sicher: number;
};

type Phase =
  | { kind: "loading" }
  | { kind: "error" }
  | ({ kind: "uebersicht" } & Daten)
  | { kind: "test"; daten: Daten; fragen: TestUebung[] }
  | { kind: "ergebnis"; daten: Daten; fragen: TestUebung[]; ergebnisse: ExamResult[] }
  | { kind: "fehler"; fehler: TestUebung[] };

async function ladeSchulaufgabe(schulaufgabe: Schulaufgabe): Promise<Daten> {
  const deviceId = getDeviceId();
  const [alleThemen, progress] = await Promise.all([
    fetchPath(),
    fetchProgress(deviceId),
  ]);
  const stoff = stoffLektionen(schulaufgabe, alleThemen);

  // Jede Lektion gehoert zu genau einem Punkt (dem ersten, der sie nennt).
  const punktJeLektion = new Map<string, number>();
  stoff.forEach((s, i) => {
    for (const l of s.lektionen) if (!punktJeLektion.has(l.id)) punktJeLektion.set(l.id, i);
  });
  const zeilen = await fetchExercisesForLessons([...punktJeLektion.keys()]);
  const uebungen: TestUebung[] = zeilen.flatMap((z) => {
    const i = punktJeLektion.get(z.lesson_id);
    if (i === undefined) return [];
    return [{
      id: z.id,
      lessonId: z.lesson_id,
      type: z.type,
      data: mitKontext(z.data, stoff[i].stoff.kontext),
      gruppe: String(i),
    }];
  });

  // Versuche je Punkt einzeln holen: Die IDs landen in der URL (siehe
  // fetchAttemptsForExercises), und jeder Punkt bekommt sein eigenes Limit.
  const versuche = (
    await Promise.all(
      stoff.map((_, i) =>
        fetchAttemptsForExercises(
          deviceId,
          uebungen.filter((u) => u.gruppe === String(i)).map((u) => u.id),
        ),
      ),
    )
  ).flat();
  const stats = baueVersuchsStatistik(versuche);

  const erledigt = new Set(progress.map((p) => p.lesson_id));
  const punkte: Punkt[] = stoff.map((s, i) => {
    const ids = uebungen.filter((u) => u.gruppe === String(i)).map((u) => u.id);
    return {
      ...s,
      geschafft: s.lektionen.filter((l) => erledigt.has(l.id)).length,
      fragen: ids.length,
      sicher: ids.filter((id) => istSicher(stats, id)).length,
    };
  });
  const sicher = uebungen.filter((u) => istSicher(stats, u.id)).length;
  return { punkte, uebungen, stats, sicher };
}

function Kopf({ schulaufgabe }: { schulaufgabe: Schulaufgabe }) {
  return (
    <>
      <Link
        href="/pruefungstraining"
        className="flex min-h-12 w-fit items-center gap-2 rounded-2xl pr-4 text-base font-bold text-primary-dark"
      >
        <span aria-hidden>←</span> Alle Prüfungen
      </Link>
      <div className="mt-2 flex items-center gap-3">
        <span className="text-5xl" aria-hidden>
          {schulaufgabe.icon}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-bold text-primary-dark">
            Prüfungs-Training <span aria-hidden>🎯</span>
          </span>
          <h1 className="text-2xl font-extrabold text-ink">{schulaufgabe.titel}</h1>
          <span className="text-sm font-semibold text-ink/70">
            Schulaufgabe am {schulaufgabenTag(schulaufgabe.datum)} ·{" "}
            {wannText(schulaufgabe.datum, berlinToday())}
          </span>
        </span>
      </div>
    </>
  );
}

export function SchulaufgabeSeite({ schulaufgabe }: { schulaufgabe: Schulaufgabe }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const vorbei = schulaufgabe.datum < berlinToday();

  const neuLaden = useCallback(() => {
    setPhase({ kind: "loading" });
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (vorbei) return;
    let cancelled = false;
    (async () => {
      try {
        const daten = await ladeSchulaufgabe(schulaufgabe);
        if (!cancelled) setPhase({ kind: "uebersicht", ...daten });
      } catch {
        if (!cancelled) setPhase({ kind: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [schulaufgabe, reloadKey, vorbei]);

  // Der ExamPlayer ruft onDone nach der letzten Antwort auf. Stabil halten,
  // weil der Player es auch in einem Effekt benutzt.
  const testFertig = useCallback((ergebnisse: ExamResult[]) => {
    setPhase((prev) =>
      prev.kind === "test"
        ? { kind: "ergebnis", daten: prev.daten, fragen: prev.fragen, ergebnisse }
        : prev,
    );
    // Test zaehlt als Lern-Aktivitaet (Streak) - 5 XP je richtiger Antwort.
    try {
      const deviceId = getDeviceId();
      const richtig = ergebnisse.filter((e) => e.correct).length;
      if (deviceId && richtig > 0) void bumpDailyActivity(deviceId, richtig * 5);
    } catch {
      // egal - das Ergebnis zeigen wir trotzdem
    }
  }, []);

  if (vorbei) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-8 px-4">
        <Mascot mood="neutral" message="Diese Schulaufgabe ist schon vorbei. 🎉" />
        <Button size="lg" onClick={() => router.push("/pruefungstraining")}>
          Zu allen Prüfungen
        </Button>
      </div>
    );
  }

  if (phase.kind === "loading") {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <p className="animate-pulse text-lg font-semibold text-ink/60">
          Einen Moment bitte …
        </p>
      </div>
    );
  }

  if (phase.kind === "error") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-8 px-4">
        <Mascot mood="neutral" message="Gerade klappt es nicht. Versuch es später nochmal." />
        <Button size="lg" onClick={neuLaden}>
          Nochmal versuchen
        </Button>
      </div>
    );
  }

  if (phase.kind === "test") {
    return <ExamPlayer exercises={phase.fragen} onQuit={neuLaden} onDone={testFertig} />;
  }

  if (phase.kind === "fehler") {
    // Fehler gleich nachueben: wie im Pruefungs-Training, ausserhalb des
    // Lernflusses und zurueck hierher.
    return (
      <LessonPlayer
        mode="practice"
        exercisesOverride={phase.fehler}
        onExit={neuLaden}
        zaehltFuerLernfluss={false}
      />
    );
  }

  if (phase.kind === "ergebnis") {
    const gesamt = phase.ergebnisse.length;
    const richtig = phase.ergebnisse.filter((e) => e.correct).length;
    const prozent = gesamt > 0 ? Math.round((richtig / gesamt) * 100) : 0;
    const falschIds = new Set(
      phase.ergebnisse.filter((e) => !e.correct).map((e) => e.exerciseId),
    );
    const fehler = phase.fragen.filter((f) => falschIds.has(f.id));
    // Welche Punkte vom Stoffzettel sollte sie sich nochmal anschauen?
    const fehlerJePunkt = new Map<number, number>();
    for (const f of fehler) {
      const i = Number(f.gruppe);
      fehlerJePunkt.set(i, (fehlerJePunkt.get(i) ?? 0) + 1);
    }
    const nochmal = [...fehlerJePunkt.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .map(([i, anzahl]) => ({ punkt: phase.daten.punkte[i], anzahl }))
      .filter((e) => Boolean(e.punkt));
    const message =
      gesamt === 0
        ? "Da ist etwas schiefgegangen. Starte den Test einfach nochmal."
        : prozent >= 90
          ? "Wow! Das sitzt richtig gut. 🎉"
          : prozent >= 70
            ? "Gut gemacht! Übe noch deine Fehler, dann bist du bereit. 💪"
            : "Guter Anfang! Schau dir die Punkte unten nochmal an. 🌱";

    return (
      <div className="mx-auto flex h-full w-full max-w-md flex-col overflow-y-auto overscroll-contain px-4 py-6">
        <Mascot mood="cheer" size={90} message={message} />
        <p className="mt-4 text-center text-4xl font-extrabold text-primary-dark">
          {richtig} von {gesamt} richtig
        </p>
        <p className="mt-1 text-center text-base font-semibold text-ink/70">
          Das sind {prozent}%.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          {fehler.length > 0 && (
            <Button size="lg" full onClick={() => setPhase({ kind: "fehler", fehler })}>
              <span aria-hidden>🔁</span> Meine {fehler.length}{" "}
              {fehler.length === 1 ? "Fehler-Frage" : "Fehler-Fragen"} üben
            </Button>
          )}
          <Button
            size="lg"
            full
            variant={fehler.length > 0 ? "secondary" : "primary"}
            onClick={() =>
              setPhase({
                kind: "test",
                daten: phase.daten,
                fragen: waehleTestUebungen(phase.daten.uebungen, phase.daten.stats, TEST_ANZAHL),
              })
            }
          >
            Neuer Test
          </Button>
        </div>
        {nochmal.length > 0 && (
          <>
            <h2 className="mt-7 mb-3 text-lg font-extrabold text-ink">
              Das schaust du dir nochmal an
            </h2>
            <div className="flex flex-col gap-2.5">
              {nochmal.map(({ punkt, anzahl }) => (
                <Link
                  key={punkt.stoff.titel}
                  href={punkt.stoff.link}
                  className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-warning bg-warning-light p-3 select-none active:translate-y-0.5 active:border-b-2"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-bold text-ink">{punkt.stoff.titel}</span>
                    <span className="text-sm text-ink/70">{anzahl} Fehler im Test</span>
                  </span>
                  <span className="text-xl text-primary-dark" aria-hidden>
                    ▶
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
        <Button size="lg" full variant="secondary" className="mt-6" onClick={neuLaden}>
          Zur Übersicht
        </Button>
        <div className="pb-6" />
      </div>
    );
  }

  // Uebersicht
  const { punkte, uebungen, stats, sicher } = phase;
  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col overflow-y-auto overscroll-contain px-4 py-6">
      <Kopf schulaufgabe={schulaufgabe} />

      <Card className="mt-5 flex flex-col gap-3 p-4">
        <p className="text-lg font-extrabold text-ink">
          <span aria-hidden>📝 </span>Test üben
        </p>
        <p className="text-sm text-ink/70">
          {Math.min(TEST_ANZAHL, uebungen.length)} gemischte Fragen aus dem ganzen
          Stoff – wie in der Schulaufgabe. Jeder Punkt kommt dran, zuerst das, was
          noch nicht sitzt.
        </p>
        <div
          className="h-3 w-full overflow-hidden rounded-full bg-locked"
          role="img"
          aria-label={`${sicher} von ${uebungen.length} Fragen sitzen schon`}
        >
          <span
            className="block h-full rounded-full bg-success"
            style={{
              width: `${uebungen.length > 0 ? Math.round((sicher / uebungen.length) * 100) : 0}%`,
            }}
          />
        </div>
        <p className="text-sm font-semibold text-ink/70">
          Schon sicher: {sicher} von {uebungen.length} Fragen
        </p>
        <Button
          size="lg"
          full
          disabled={uebungen.length === 0}
          onClick={() =>
            setPhase({
              kind: "test",
              daten: { punkte, uebungen, stats, sicher },
              fragen: waehleTestUebungen(uebungen, stats, TEST_ANZAHL),
            })
          }
        >
          <span aria-hidden>▶</span> Test starten
        </Button>
      </Card>

      <section aria-label="Das kommt dran" className="pt-7">
        <h2 className="text-lg font-extrabold text-ink">Das kommt dran</h2>
        <p className="mt-1 mb-3 text-sm text-ink/70">
          Das steht auf den Zetteln zur Schulaufgabe. Tippe einen Punkt an, um ihn zu lernen.
        </p>
        <ol className="flex flex-col gap-2.5">
          {punkte.map((punkt, i) => (
            <li key={punkt.stoff.titel}>
              <Link
                href={punkt.stoff.link}
                aria-label={`${punkt.stoff.titel}: ${punkt.geschafft} von ${punkt.lektionen.length} Lektionen geschafft, ${punkt.sicher} von ${punkt.fragen} Fragen sitzen.`}
                className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-locked bg-white p-3 select-none active:translate-y-0.5 active:border-b-2"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-lg font-extrabold text-primary-dark"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col" aria-hidden>
                  <span className="leading-snug font-bold text-ink">{punkt.stoff.titel}</span>
                  <span className="text-sm font-semibold text-ink/60">
                    {punkt.geschafft} von {punkt.lektionen.length}{" "}
                    {punkt.lektionen.length === 1 ? "Lektion" : "Lektionen"} · {punkt.sicher} von{" "}
                    {punkt.fragen} Fragen sicher
                  </span>
                </span>
                <span className="text-xl text-primary-dark" aria-hidden>
                  ▶
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <div className="pb-8" />
    </div>
  );
}
