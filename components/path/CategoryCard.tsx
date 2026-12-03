// Bereichs-Karte ("Uebermappe") auf der Startseite: kompakte Kachel fuer ein
// Raster mit zwei Spalten (iPhone 13 mini, Xavier 2026-12-03: das Wichtige
// auf einen Blick). Icon und Anzahl Themen oben, darunter der Titel und ein
// Fortschrittsbalken ueber alle Lektionen des Bereichs.
import Link from "next/link";
import type { CategoryWithTopics } from "@/lib/categories";

export function CategoryCard({
  category,
  completedLessonIds,
}: {
  category: CategoryWithTopics;
  completedLessonIds: Set<string>;
}) {
  const allLessons = category.topics.flatMap((t) => t.lessons);
  const total = allLessons.length;
  const done = allLessons.filter((l) => completedLessonIds.has(l.id)).length;
  const percent = total > 0 ? (done / total) * 100 : 0;
  const themen = `${category.topics.length} ${category.topics.length === 1 ? "Thema" : "Themen"}`;

  return (
    <Link
      href={`/bereich/${category.slug}`}
      aria-label={`${category.title} – ${themen}, ${done} von ${total} Lektionen geschafft`}
      className="flex h-full min-h-28 w-full flex-col gap-1.5 rounded-2xl border-2 border-b-4 border-locked bg-white p-3 select-none active:translate-y-0.5 active:border-b-2"
    >
      <span className="flex items-start justify-between gap-2" aria-hidden>
        <span className="text-3xl leading-none">{category.icon}</span>
        <span className="text-xs font-semibold text-ink/60">{themen}</span>
      </span>
      <span className="text-[15px] leading-snug font-bold text-ink" aria-hidden>
        {category.title}
      </span>
      <span className="mt-auto flex items-center gap-2" aria-hidden>
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-locked">
          <span
            className="block h-full rounded-full bg-primary"
            style={{ width: `${percent}%` }}
          />
        </span>
        <span className="text-xs font-semibold text-ink/70">
          {done}/{total}
        </span>
      </span>
    </Link>
  );
}
