"use client";
// Grammatik zum Nachschlagen, Uebersicht (Mama, 2026-12-03): alle Kapitel
// eines Themas, z. B. Simple Present und Present Progressive fuer Englisch.
// Inhalt in content/grammatik/<thema>.json (lib/grammatik.ts). Nur lesen -
// keine XP, kein Eintrag im Lernfluss, nie gesperrt.
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { grammatikFuerThema } from "@/lib/grammatik";

function param(wert: string | string[] | undefined): string {
  return Array.isArray(wert) ? (wert[0] ?? "") : (wert ?? "");
}

export default function GrammatikPage() {
  const params = useParams<{ thema: string }>();
  const thema = param(params.thema);
  const grammatik = grammatikFuerThema(thema);

  return (
    <div className="flex min-h-svh flex-col">
      <div className="mx-auto w-full max-w-md px-4 pt-4 pb-10">
        <Link
          href={`/thema/${thema}`}
          className="flex min-h-12 w-fit items-center gap-2 rounded-2xl pr-4 text-base font-bold text-primary-dark"
        >
          <span aria-hidden>←</span> Zurück
        </Link>

        {!grammatik ? (
          <Card className="mt-4">
            <p className="text-base font-bold text-ink">Hier gibt es keine Grammatik.</p>
          </Card>
        ) : (
          <>
            <div className="flex items-center gap-4 pt-4 pb-2">
              <span className="text-5xl" aria-hidden>
                📖
              </span>
              <h1 className="text-2xl font-extrabold text-ink">{grammatik.titel}</h1>
            </div>
            <p className="pb-5 text-base text-ink/70">
              Hier kannst du jederzeit nachschauen. Tippe auf 🔊, dann hörst du den Satz.
            </p>

            <ul className="flex flex-col gap-2.5">
              {grammatik.kapitel.map((kapitel) => (
                <li key={kapitel.slug}>
                  <Link
                    href={`/grammatik/${grammatik.thema}/${kapitel.slug}`}
                    className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-locked bg-white p-3 select-none active:translate-y-0.5 active:border-b-2"
                  >
                    <span className="text-3xl" aria-hidden>
                      {kapitel.icon}
                    </span>
                    <span className="flex flex-1 flex-col">
                      <span className="text-base font-bold text-ink">{kapitel.titel}</span>
                      <span className="text-sm font-semibold text-ink/70">
                        {kapitel.untertitel}
                      </span>
                    </span>
                    <span className="text-xl text-primary-dark" aria-hidden>
                      ▶
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
