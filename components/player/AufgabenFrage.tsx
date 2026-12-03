// Die Aufgabe oben im Lektions- und im Test-Player: Frage + Vorlese-Knopf.
//
// iPhone 13 mini (Xavier, 2026-12-03: "in den Uebungen" soll man das
// Wichtige auf einen Blick sehen): Der Vorlese-Knopf schwimmt rechts oben,
// die Frage fliesst darunter ueber die volle Breite weiter, statt die ganze
// Zeit neben dem Knopf schmal zu bleiben. Dazu weniger Leerraum ueber und
// unter der Frage und auf schmalen Handys etwas kleinere Schrift (18 statt
// 20 px). So bleibt mehr Platz fuer die Antworten ueber dem Pruefen-Knopf.
import { PromptText } from "@/components/ui/PromptText";
import { TTSButton } from "@/components/ui/TTSButton";

export function AufgabenFrage({
  prompt,
  vorlesen,
  lang,
  sticky,
}: {
  prompt: string;
  /** Text fuer den Vorlese-Knopf (Frage + Antworten). */
  vorlesen: string;
  lang?: string;
  /** Bleibt beim Scrollen oben stehen (nicht waehrend der Rueckmeldung). */
  sticky: boolean;
}) {
  return (
    <div
      className={`-mx-4 flow-root bg-white px-4 pt-2 pb-4 ${
        sticky ? "sticky top-0 z-10" : ""
      }`}
    >
      <div className="float-right mb-1 ml-3 flex">
        <TTSButton text={vorlesen} lang={lang} />
      </div>
      <h1 className="text-xl font-bold text-ink schmal:text-lg">
        <PromptText text={prompt} />
      </h1>
    </div>
  );
}
