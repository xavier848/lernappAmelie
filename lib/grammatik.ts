// Grammatik zum Nachschlagen (Mama, 03.12.2026: "eine Art Grammatiklexikon
// oder Nachschlagewerk, in dem sie bei Bedarf immer wieder nachschauen kann").
//
// Die Kapitel liegen in content/grammatik/<thema>.json. Sie sind in eigenen
// Worten geschrieben und gegliedert wie die Seiten im Grammatikbuch der
// Klasse (Beispielsaetze, Formen, Bildungsregel, Anwendung, Zeitangaben).
// Fotos der Buchseiten kommen bewusst nicht in die App: Auf dem kleinen
// Bildschirm sind sie schlecht lesbar, die Vorlese-Knoepfe gingen verloren,
// und die App ist oeffentlich erreichbar.
//
// Jeder Abschnitt hat denselben Aufbau wie ein Lernzettel (lib/intro-format.ts):
// Absaetze, Beispielkarten "> fremd = deutsch" mit Vorlese-Knopf, "MERKE:".
// Wie die Vokabeln geht die Grammatik mit der App aus - in der Datenbank steht
// nichts davon, und die Seiten schreiben auch nichts hinein.
import { z } from "zod";
import englischSchule from "@/content/grammatik/englisch-schule.json";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const abschnittSchema = z.object({
  titel: z.string().min(1),
  text: z.string().min(1),
});

const kapitelSchema = z.object({
  slug,
  titel: z.string().min(1),
  untertitel: z.string().min(1),
  icon: z.string().min(1),
  /** Woher der Stoff kommt, z. B. "Grammatikbuch Seite 28". */
  quelle: z.string().min(1),
  abschnitte: z.array(abschnittSchema).min(1),
});

export const grammatikSchema = z
  .object({
    thema: slug,
    titel: z.string().min(1),
    /** Sprache der Beispielsaetze fuer die Vorlese-Knoepfe, z. B. "en-GB". */
    sprache: z.string().min(2),
    kapitel: z.array(kapitelSchema).min(1),
  })
  .superRefine((grammatik, ctx) => {
    const slugs = new Set<string>();
    for (const kapitel of grammatik.kapitel) {
      if (slugs.has(kapitel.slug)) {
        ctx.addIssue({ code: "custom", message: `Kapitel-Slug doppelt: ${kapitel.slug}` });
      }
      slugs.add(kapitel.slug);
    }
  });

export type Abschnitt = z.infer<typeof abschnittSchema>;
export type Kapitel = z.infer<typeof kapitelSchema>;
export type Grammatik = z.infer<typeof grammatikSchema>;

/** Alle Grammatik-Sammlungen der App (eine pro Thema). */
export const GRAMMATIKEN: Grammatik[] = [grammatikSchema.parse(englischSchule)];

/** Die Grammatik zu einem Thema, falls es eine gibt. */
export function grammatikFuerThema(
  topicSlug: string | null | undefined,
): Grammatik | undefined {
  return GRAMMATIKEN.find((g) => g.thema === topicSlug);
}

/** Ein Kapitel mit seinen Nachbarn, falls es das Kapitel gibt. */
export function findeKapitel(
  thema: string,
  kapitelSlug: string,
):
  | { grammatik: Grammatik; kapitel: Kapitel; vorher?: Kapitel; nachher?: Kapitel }
  | undefined {
  const grammatik = grammatikFuerThema(thema);
  if (!grammatik) return undefined;
  const index = grammatik.kapitel.findIndex((k) => k.slug === kapitelSlug);
  if (index < 0) return undefined;
  return {
    grammatik,
    kapitel: grammatik.kapitel[index],
    vorher: grammatik.kapitel[index - 1],
    nachher: grammatik.kapitel[index + 1],
  };
}
