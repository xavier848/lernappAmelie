"use client";
// Grammatik zum Nachschlagen, ein Kapitel (Mama, 2026-12-03). Aufgebaut wie
// die Seite im Grammatikbuch: Abschnitte mit Ueberschrift, darin dieselben
// Bausteine wie ein Lernzettel (Absaetze, Beispielkarten mit Vorlese-Knopf,
// Merk-Kasten). Unten geht es zum naechsten Kapitel.
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { IntroBlocks } from "@/components/ui/IntroBlocks";
import { findeKapitel } from "@/lib/grammatik";

function param(wert: string | string[] | undefined): string {
  return Array.isArray(wert) ? (wert[0] ?? "") : (wert ?? "");
}

export default function GrammatikKapitelPage() {
  const params = useParams<{ thema: string; kapitel: string }>();
  const thema = param(params.thema);
  const treffer = findeKapitel(thema, param(params.kapitel));

  return (
    <div className="flex min-h-svh flex-col">
      <div className="mx-auto w-full max-w-md px-4 pt-4 pb-10">
        <Link
          href={`/grammatik/${thema}`}
          className="flex min-h-12 w-fit items-center gap-2 rounded-2xl pr-4 text-base font-bold text-primary-dark"
        >
          <span aria-hidden>←</span> Alle Kapitel
        </Link>

        {!treffer ? (
          <Card className="mt-4">
            <p className="text-base font-bold text-ink">Dieses Kapitel gibt es nicht.</p>
          </Card>
        ) : (
          <>
            <div className="flex items-center gap-4 pt-4 pb-1">
              <span className="text-5xl" aria-hidden>
                {treffer.kapitel.icon}
              </span>
              <h1 className="text-2xl font-extrabold text-ink">{treffer.kapitel.titel}</h1>
            </div>
            <p className="pb-5 text-sm font-semibold text-ink/60">{treffer.kapitel.quelle}</p>

            <div className="flex flex-col gap-8">
              {treffer.kapitel.abschnitte.map((abschnitt, index) => (
                <section key={abschnitt.titel} aria-label={abschnitt.titel}>
                  <h2 className="mb-3 text-lg font-extrabold text-primary-dark">
                    {index + 1}. {abschnitt.titel}
                  </h2>
                  <IntroBlocks intro={abschnitt.text} lang={treffer.grammatik.sprache} />
                </section>
              ))}
            </div>

            {treffer.nachher ? (
              <Link
                href={`/grammatik/${thema}/${treffer.nachher.slug}`}
                className="mt-10 flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-primary bg-white p-3 select-none active:translate-y-0.5 active:border-b-2"
              >
                <span className="text-3xl" aria-hidden>
                  {treffer.nachher.icon}
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-sm font-semibold text-ink/70">Nächstes Kapitel</span>
                  <span className="text-base font-bold text-primary-dark">
                    {treffer.nachher.titel}
                  </span>
                </span>
                <span className="text-xl text-primary-dark" aria-hidden>
                  ▶
                </span>
              </Link>
            ) : (
              <Link
                href={`/grammatik/${thema}`}
                className="mt-10 flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-b-4 border-primary bg-white p-3 text-base font-bold text-primary-dark select-none active:translate-y-0.5 active:border-b-2"
              >
                Zurück zu allen Kapiteln
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
