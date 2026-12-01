# Schulaufgaben im Dezember (01.12.2026)

Mama hat am 01.12. in der WhatsApp-Gruppe „LernApp Amelie“ den Stoff für zwei Schulaufgaben geschickt:

- **Personenbetreuung, Dienstag 08.12.2026:** das Lernheft der Lehrerin „Wahrnehmung und Beobachtung“ (17 Seiten). Ihr Wunsch: „Vielleicht sind einige Inhalte schon in der App vorhanden. Könntest du bitte noch einmal schauen und alles, was noch fehlt, ergänzen?“
- **Politik und Gesellschaft (PuG), 15.12.2026:** der Stoffzettel der Klasse und vier Blätter. Ihr Wunsch: den gesamten Lernstoff in drei Kategorien aufteilen – Jugendarbeitsschutzgesetz, Arbeitsschutzgesetze für Erwachsene, Ausbildung und Arbeitsvertrag. „Es ist wichtig, dass diese beiden Kategorien getrennt bleiben, damit Amelie die unterschiedlichen Bestimmungen für Jugendliche und Erwachsene nicht verwechselt.“ Und: „wirklich nur das übernehmen, was auf den Arbeitsblättern steht“.

Vom Blatt „Duale und schulische Ausbildung im Vergleich“ gab es zwei Fassungen. Xavier hat die neuere nachgeschickt; nur sie ist umgesetzt.

## PuG: drei Bereiche

| Bereich (`lib/categories.ts`) | Themen | Lektionen |
|---|---|---|
| ⚖️ Jugendarbeitsschutzgesetz (`jugendarbeitsschutzgesetz`, neu) | `jugendarbeitsschutz` | 10 (Blätter A–D vom 12.11.), vorher in „Arbeit & Sicherheit“ |
| 🛡️ Arbeitsschutzgesetze für Erwachsene (`schutzgesetze`, nur umbenannt) | 6 Themen vom 30.11. | 12 |
| 💼 Ausbildung und Arbeitsvertrag (`ausbildung-arbeitsvertrag`, neu) | `ausbildung`, `arbeitsvertrag`, `arbeitsvertrag-ueben`, `pflichten-arbeitsvertrag` | 11 (7 neu, 4 verschoben) |

- **Arbeitsvertrag verschoben:** Die Lektionen 11–14 des Themas Jugendarbeitsschutz (14 Mindestinhalte, Lernkarte und Lukas, Quiz) stehen jetzt in „Arbeitsvertrag: Mindestinhalte“ (1–2) und „Arbeitsvertrag üben“ (1–2). In der Datenbank werden sie nur umgehängt; die IDs bleiben, Fortschritt und Antworten gehen nicht verloren (Amelie hatte sie noch nicht angefangen).
- **Nichts vermischt:** In diesen vier Lektionen standen Sätze zum Urlaub für Jugendliche (30, 27 oder 25 Werktage) und eine falsche Antwort mit „Jugendlichen“. Sie sind entfernt bzw. neutral ersetzt. `lib/pug-bereiche-inhalt.test.ts` hält fest, dass im Bereich „Ausbildung und Arbeitsvertrag“ nichts aus dem Jugendarbeitsschutz vorkommt.
- **Höchstens 3 Lektionen je Thema** wie bei den Schutzgesetzen: Die Themen-Pause des Lernflusses greift nie mitten im Stoff.
- **„Lohnfortzahlung im Krankheitsfall“:** So heißt es auf dem Stoffzettel; in der App kam das Wort nicht vor. Lektion 1 der Entgeltfortzahlung erklärt es im Lernzettel und fragt es in einer neuen 7. Übung ab.

### Neue Lektionen

| Thema | Lektion | Blatt |
|---|---|---|
| Die Ausbildung | 1 Gründe für eine Ausbildung · 2 Freie Berufswahl · 3 Duale und schulische Ausbildung | „Die Ausbildung“ (S. 1 und 2) |
| Arbeitsvertrag: Mindestinhalte | 3 Mindestinhalte erkennen | „Die 14 Mindestinhalte – übersichtlich und einfach erklärt“ |
| Pflichten im Arbeitsvertrag | 1 Pflichten des Arbeitgebers · 2 Pflichten des Arbeitnehmers · 3 Welche Pflicht wurde verletzt? | „Der Arbeitsvertrag – Pflichten der Vertragsparteien“ |

### Stoffzettel → App

| Stoffzettel | Wo in der App |
|---|---|
| Vier Gründe für eine Ausbildung kennen | Die Ausbildung, Lektion 1 (und 2) |
| Je zwei Vor- und Nachteile der dualen und schulischen Ausbildung | Die Ausbildung, Lektion 3 |
| BBiG: Was regelt das BBiG? 3 Inhalte | **fehlt – kein Blatt** |
| Ausbildungsordnung: 4 Inhalte | **fehlt – kein Blatt** |
| Unterschied Fortbildung und Weiterbildung | **fehlt – kein Blatt** (Weiter- und Fortbildung nur als Mindestinhalt) |
| Arbeitsvertrag: mindestens 5 Mindestinhalte nennen und erkennen | Arbeitsvertrag: Mindestinhalte (3) und Arbeitsvertrag üben (2) |
| Pflichten Arbeitnehmer und Arbeitgeber | Pflichten im Arbeitsvertrag (3) |
| Schutzgesetze: Arbeitszeitgesetz, Mutterschutzgesetz, Lohnfortzahlung im Krankheitsfall, Bundesurlaubsgesetz | Bereich Arbeitsschutzgesetze für Erwachsene |
| Jugendarbeitsschutzgesetz | Bereich Jugendarbeitsschutzgesetz |

Mama dachte, es gebe schon eine eigene Kategorie „Weiterbildung“. Die gab es nie.

## Personenbetreuung: Lernheft → Prüfungs-Training

Das Prüfungs-Training `pruefung-wahrnehmung` hatte 19 Lektionen aus Mamas ChatGPT-Plakaten vom Oktober (`docs/pruefung-wahrnehmung-2026-10-27.md`). Die Lektionen 20–31 ergänzen, was das Lernheft der Lehrerin zusätzlich verlangt, mit den Worten und Beispielen des Lernhefts. Jede Frage nennt das Lernheft, damit sie auch im gemischten „Test üben“ eindeutig ist.

| Lernheft | Lektion |
|---|---|
| S. 1 Tafel, S. 2 Wahrnehmung und Sinne | 20 Wahrnehmung über die Sinne |
| S. 3 Prozess (Reiz – Erregung – Empfindung – Wahrnehmung) | 21 |
| S. 4 Wahrnehmungsstörungen | 22 Wahrnehmungsstörungen und Hilfen im Alter |
| S. 5 Einflussfaktoren, Entstehung der Wahrnehmungsfehler | 23 |
| S. 6–7 Sarah, logischer Fehler | 24 |
| S. 7–8 Hof-Effekt, Tendenz zur Mitte, Filmfiguren | 25 |
| S. 1 Tafel, S. 9 Beobachtung | 26 Alltagsbeobachtung und fachliche Beobachtung |
| S. 10 Fachliche Beobachtung | 27 |
| S. 11 Hauswirtschaft | 28 |
| S. 12–13 Beobachtungsfehler | 29 |
| S. 14–15, 17 Beobachten, beschreiben, bewerten | 30 |
| S. 16 Alltags- oder fachliche Beobachtung | 31 |

### Nicht abgefragt (auf dem Blatt unklar)

- S. 16: „Jana achtet nicht auf Sauberkeit“ (FB angekreuzt, eingekreist mit „?“) und „Lea ist unfreundlich zu den Gästen“ (FB angekreuzt, aber „unfreundlich“ ist wertend). Die übrigen 18 Sätze sind abgefragt.
- S. 17 (Film): nur das Prinzip – Fragebogen fragt die Beobachtung ab, Feld „Interpretation“ ist die Bewertung. Keine Film-Einzelheiten; das Kreuz bei „normal/hektisch“ ist unklar.
- S. 15: „(angespannt?)“; die drei anderen Fotos von S. 14 haben keine Lösung.
- Blatt „Duale und schulische Ausbildung“: „man sitzt sehr viel (nur sitzen)“ steht bei den Vorteilen, klingt aber wie ein Nachteil.
- Neues Blatt „14 Mindestinhalte“: Die Nummern weichen von Mamas Liste ab (z. B. Probezeit dort 6, hier 11). Die App fragt keine Nummern dieses Blattes ab und bleibt bei der schon gelernten Reihenfolge.

### Unterschiede zu älteren Lektionen (entschieden: ausgeblendet)

Die Oktober-Lektionen stammen aus ChatGPT-Plakaten und weichen an Stellen vom Lernheft ab, das die Lehrerin für die Schulaufgabe ausgegeben hat:

- **Logischer Fehler und Hof-Effekt.** Lernheft: logischer Fehler = Schluss von einer Eigenschaft auf eine zweite, die nicht damit zusammenhängt (leise Stimme → setzt sich nicht durch; blond → dumm); Hof-Effekt = eine Eigenschaft strahlt wie ein Licht auf alles (Sarah spricht langsam → macht alles langsam; Elsa). Lektion 16 (Merksatz „Hof-Effekt: Von einer Eigenschaft schließe ich auf andere Eigenschaften“), Lektion 15 (Definition fast wörtlich wie der logische Fehler im Lernheft; „freundlich → zuverlässig“, „sportlich → fleißig“, „schick → klug“ als Hof-Effekt) und Lektion 13 (Ü6 „sportlich, also auch zuverlässig“, Ü8 „hübsch → klug“ als Hof-Effekt) lösen solche Fälle anders. Lektion 17 (Arten logischer Fehler) steht nicht im Lernheft.
- **Ablauf der Wahrnehmung.** Lektion 5 lehrt andere vier Schritte (Reizaufnahme, Reizweiterleitung, Reizverarbeitung, Reaktion). Lektion 21 sagt deshalb ausdrücklich, dass für die Schulaufgabe die vier Kästen des Lernhefts gelten.
- Kleinere Unterschiede ohne Widerspruch: „objektive Wahrnehmung“ (Lektion 7), „meist unbewusst“ (1, 8), andere Geschmacks-Beispiele (3, 4), „Schwerhörigkeit“ statt „Altersschwerhörigkeit“ (19).

Entscheidung am 01.12.2026 (Xavier hat sie an Claude abgegeben): Die Lektionen 5, 13, 15, 16 und 17 sind ausgeblendet (`published = false`). Eine Woche vor der Schulaufgabe soll in der App nur stehen, was zum Lernheft passt. Nichts ist gelöscht, Fortschritt und Antworten bleiben. Die Dateien bleiben im Repo; `scripts/seed.ts` lässt `published` bestehender Lektionen unverändert. Nach der Schulaufgabe kann man neu entscheiden. Wieder einblenden: `update lessons set published = true where slug in ('pruefung-wahrnehmung-05-ablauf-4-schritte', 'pruefung-wahrnehmung-13-welcher-fehler-passt', 'pruefung-wahrnehmung-15-halo-effekt-folgen', 'pruefung-wahrnehmung-16-hof-effekt-oder-logischer-fehler', 'pruefung-wahrnehmung-17-arten-logischer-fehler');`

## Offene Fragen an die Lehrerin

1. S. 16: Sind „Jana achtet nicht auf Sauberkeit“ und „Lea ist unfreundlich zu den Gästen“ Alltags- oder fachliche Beobachtungen?
2. Duale/schulische Ausbildung: Ist „man sitzt sehr viel“ ein Vorteil oder ein Nachteil?
3. Vom Fragebogen zu den Schutzgesetzen (30.11.) sind drei Fragen bewusst nicht in der App, weil sie den Blättern widersprechen (siehe `docs/schutzgesetze-2026-11-30.md`).

## In die App bringen

1. Pull Request mergen (Bereiche, Themen, Lektions-Dateien, Tests). Ohne Daten bleibt „Ausbildung und Arbeitsvertrag“ ausgeblendet (leere Bereiche erscheinen nicht); der Bereich „Jugendarbeitsschutzgesetz“ zeigt sofort das vorhandene Thema.
2. Danach das SQL in Supabase ausführen: 4 Themen einfügen, 4 Lektionen umhängen (UPDATE), 6 Inhalte angleichen (UPDATE), 1 Übung anhängen, 19 Lektionen mit 158 Übungen einfügen, 5 ältere Lektionen ausblenden (siehe oben). Nichts wird gelöscht, mehrfach ausführbar. Lokal (PGlite) getestet: Vom Live-Stand (60 Themen, 899 Lektionen, 8622 Übungen) aus ist das Ergebnis in allen 64 Themen gleich dem Repo plus den 5 ausgeblendeten Lektionen, ein zweiter Lauf ändert nichts.

## Geprüft

- Alle 19 neuen Lektionen gegen die Blätter gelesen; Prüfskript (Schema, 6–10 Übungen, Erklärungen, Emoji, Antwortlängen) ohne Fehler; `npx tsx scripts/seed.ts --check` OK (64 Themen, 918 Lektionen).
- Neue Tests: `lib/pug-bereiche-inhalt.test.ts`, `lib/pruefung-wahrnehmung-lernheft.test.ts`, angepasst `lib/categories.test.ts`.
- Lokale Vorschau mit Testdaten statt Supabase: alle 203 Übungen der 24 neuen und geänderten Lektionen einmal geöffnet, ohne Fehler.
- `vitest`: 17 Tests in 7 Dateien (Komponenten-Tests der Übungsarten, `content-schema`, `seed`) schlagen fehl – genauso auf `main` (b510a1b), unabhängig von dieser Änderung.
