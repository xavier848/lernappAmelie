// Zeigt einen Aufgaben-Prompt lesbar an: kurzer Kontext-Vorspann klein/
// gedaempft, jeder Satz auf einer eigenen Zeile (siehe lib/prompt-format.ts).
// So klebt nicht mehr alles in einem Block (Xavier-Feedback 2026-07-10).
// Bewusst Block-Zeilen statt Flexbox: So fliesst der Text um den Vorlese-
// Knopf herum (components/player/AufgabenFrage.tsx) und nutzt darunter die
// volle Breite.
import { splitPrompt } from "@/lib/prompt-format";

export function PromptText({ text }: { text: string }) {
  const { lead, lines } = splitPrompt(text);
  return (
    <span className="block">
      {lead && (
        <span className="block text-sm font-semibold text-ink/55">{lead}</span>
      )}
      {lines.map((line, index) => (
        <span
          key={index}
          className={`block leading-snug ${lead || index > 0 ? "mt-1.5" : ""}`}
        >
          {line}
        </span>
      ))}
    </span>
  );
}
