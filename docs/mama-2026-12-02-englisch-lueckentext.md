# Mama, 01./02.12.2026: Lückentext raus, Englisch-Blätter in die App

Quelle: WhatsApp-Gruppe „LernApp Amelie“ (Screenshot von Xavier am 02.12.).

## 1. „Den Teil bitte rausnehmen. Ist zu schwer“ (Mama, 01.12., 18:38)

Gemeint ist die Übung im Screenshot: „🧩 Lückentext aus dem Lernheft: Welches Wort gehört in welche Lücke? Verbinde.“ (Zuordnen, fünf Satzteile zu fünf Wörtern). Sie stand als Übung 5 in `pruefung-wahrnehmung-23-einfluss-und-entstehung` und war die einzige Übung dieser Art. Amelie hatte sie 5-mal versucht, 2-mal richtig.

- Die Übung ist aus der Lektion entfernt. Die Lektion hat jetzt 7 statt 8 Übungen.
- Der Inhalt bleibt im Lernzettel der Lektion und in zwei einfachen Quizfragen („Wodurch entstehen laut Lernheft die Wahrnehmungsfehler?“, „Was steht im Lernheft über das (Vor-)Urteil …?“).
- Datenbank: Genau diese Übung wird gelöscht, zusammen mit ihren 5 Versuchen. Sie kommt also auch beim Wiederholen nicht mehr. Die drei Übungen danach rücken per `UPDATE` eine Stelle vor. Ihre IDs und Versuche bleiben erhalten. `scripts/seed.ts` würde stattdessen die Inhalte verschieben und die letzte Zeile löschen. Dabei würden Versuche an der falschen Übung hängen, darum hier per Hand.
- Test: `lib/pruefung-wahrnehmung-lernheft.test.ts` prüft, dass es im Prüfungs-Training Wahrnehmung keinen Lückentext zum Verbinden mehr gibt.

## 2. Englisch-Blätter (Fotos von Mama)

Abschrift: Blätter „Questions Practice“ (26.11., Teile A bis D) und „Describing a Scene: At the Landromat“ (2.12.). Auf dem Blatt steht Landromat. Die App schreibt Laundromat und sagt das einmal.

Neue Lektionen im Thema „Englisch in der Schule“ (wie die Küchen-Blätter derselben Reihe):

| Lektion | Blatt | Übungen |
|---|---|---|
| 10 Im Waschsalon: Was machen die Leute? | At the Laundromat #2 | 9 |
| 11 Im Waschsalon: Dinge und There is, There are | At the Laundromat #1, #3 | 9 |
| 12 Fragen: Ist die Frage richtig? | Questions Practice A und Verbesserungen | 9 |
| 13 Fragewörter und Fragen bauen | Questions Practice B, C, D | 9 |

Neue Vokabel-Stapel in `content/vokabeln/englisch-schule.json` (gehen mit der App aus, keine Datenbank): „Waschsalon: Was machen die Leute?“ (10 Karten), „Waschsalon: Dinge“ (17), „Fragen stellen“ (14).

Entscheidungen:
- Bei Person 4 steht auf dem Blatt „is loading / unloading“. Im Bild sieht man nicht, was sie macht. Die App beschreibt die Handlung deshalb auf Deutsch, und nur eine Antwort passt.
- B5 „___ is your best friend?“: Auf dem Blatt wurde „Where“ abgehakt, gemeint ist wohl „Who“. Die App fragt „Who“ ab und bietet „Where“ nicht als falsche Antwort an. Die Erklärung sagt, dass „Where“ auf dem Blatt auch richtig war. Ebenso bei B4 „Why/How do you like English?“.
- „favorite“ wie auf dem Blatt (amerikanisch). Der Lernzettel sagt einmal, dass man in England „favourite“ schreibt.
- Amerikanische Wörter vom Blatt (washer, dryer, pants, laundromat) bleiben stehen. Das britische Wort steht dabei: washing machine, tumble dryer, trousers, launderette. So steht es auch in Regel 7 in `docs/englisch-schule-2026-11-24.md`.

## Geprüft

- Prüfskript: 0 Fehler, 0 Hinweise. `npx tsx scripts/seed.ts --check`: 64 Themen, 922 Lektionen, 8816 Übungen.
- Ein unabhängiger Leser hat die vier Lektionen gegen die Fotos geprüft. Er fand 13 Punkte, alle sind eingearbeitet. Einer davon war ein echter Fehler: Bei „___ is your name?“ ergab die falsche Antwort „Where“ auch eine gültige Frage.
- vitest: Die neuen und geänderten Tests sind grün. Es schlagen dieselben 17 älteren Tests fehl wie auf `main`.

## Live bringen (erst nach Xaviers Ok)

1. Pull Request mergen. Die Vokabel-Stapel sind dann sofort da.
2. SQL in Supabase ausführen: Übung löschen und Rest aufrücken lassen, dann 4 Lektionen mit 36 Übungen einfügen. Mehrfach ausführbar. Lokal (PGlite) getestet: Vom Live-Stand aus (Prüfsumme gleich) ist das Ergebnis in allen 64 Themen gleich dem Repo. Ein zweiter Lauf ändert nichts.
