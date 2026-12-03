# Schulaufgabe Politik und Gesellschaft am 15.12. (03.12.2026)

Mama hat am 03.12. in der WhatsApp-Gruppe „LernApp Amelie“ ihren Zettel zur Schulaufgabe geschickt, dazu die Blätter zum Berufsbildungsgesetz (3 Seiten) und „Möglichkeiten der Fort- und Weiterbildung“, und noch einmal alle alten Blätter. Ihr Wunsch: „Beim Berufsbildungsgesetz (BBiG) weiß ich nicht, ob du das schon in der App hast. … Ich schicke dir einfach noch einmal die Bilder und hoffe, dass das Programm die entsprechenden Inhalte wiederfindet und für die nächste Schulaufgabe zusammenstellen kann.“

Maßstab ist der Stoffzettel der Klasse („EUV26: Stoff für unsere Politikschulaufgabe am 15. Dezember“), siehe auch `docs/schulaufgaben-dezember-2026-12-01.md`. Am 01.12. fehlten dort BBiG, Ausbildungsordnung und Fort-/Weiterbildung, weil es dazu noch kein Blatt gab. Auf dem handgeschriebenen Zettel zur Schulaufgabe, den Mama mitgeschickt hat, steht zusätzlich „berufliche Entwicklungsmöglichkeiten“ (die Treppe auf dem Blatt Fort- und Weiterbildung). Der Punkt ist deshalb auch im Test.

## Neu

| Thema (Bereich „Ausbildung und Arbeitsvertrag“) | Lektion | Blatt |
|---|---|---|
| 📘 Berufsbildungsgesetz (BBiG) | 1 Was regelt das BBiG? | BBiG S. 1 |
| | 2 Ausbildungsordnung und Rahmenplan | BBiG S. 2 |
| | 3 Ausbildungsvertrag und Kündigung (mit dem Fall Eva) | BBiG S. 2 und 3 |
| 🪜 Fortbildung und Weiterbildung | 1 Fortbildung oder Weiterbildung? | Fort- und Weiterbildung, Aufgabe 1 |
| | 2 Berufliche Entwicklungsmöglichkeiten | Fort- und Weiterbildung, Aufgabe 2 (Treppe) |

Die Duale und schulische Ausbildung (Seite 2 von 2) war schon am 01.12. drin (Die Ausbildung, Lektion 3).

## Probe-Schulaufgabe im Prüfungs-Training

Neu ist eine Schulaufgabe als eigene Karte im Prüfungs-Training (`lib/pruefung.ts`, `SCHULAUFGABEN`; Seite `components/pruefung/SchulaufgabeSeite.tsx`). Sie bündelt die vorhandenen Lektionen nach dem Stoffzettel, ohne etwas zu kopieren: Fortschritt und Antworten aus den Bereichen zählen mit, die Lektionen bleiben in ihren Bereichen (mit Lernfluss).

| Stoffzettel | Lektionen im Test |
|---|---|
| Vier Gründe für eine Ausbildung | Die Ausbildung 1 |
| Je zwei Vor- und Nachteile der dualen und schulischen Ausbildung | Die Ausbildung 3 |
| BBiG: Was regelt es? Ausbildungsordnung: 4 Inhalte | BBiG 1 und 2 |
| Unterschied Fortbildung und Weiterbildung | Fort- und Weiterbildung 1 |
| Berufliche Entwicklungsmöglichkeiten (handgeschriebener Zettel) | Fort- und Weiterbildung 2 |
| Arbeitsvertrag: mindestens 5 Mindestinhalte nennen und erkennen | Arbeitsvertrag: Mindestinhalte (3), Arbeitsvertrag üben (2) |
| Pflichten Arbeitnehmer und Arbeitgeber | Pflichten im Arbeitsvertrag (3) |
| Schutzgesetze: Arbeitszeitgesetz, Mutterschutzgesetz, Lohnfortzahlung im Krankheitsfall, Bundesurlaubsgesetz | die vier Themen (9) und „Kleine Prüfung: Urlaub, Krankheit und Lohn“ |
| Jugendarbeitsschutzgesetz | Jugendarbeitsschutz (10) |

- **„Test üben“:** 20 gemischte Fragen. Jeder Punkt vom Stoffzettel kommt in jedem Test dran (2 bis 3 Fragen), zuerst was noch nie oder zuletzt falsch beantwortet wurde. Danach „Fehler üben“.
- **Jugendliche und Erwachsene bleiben getrennt:** Vor jeder Testfrage steht klein, wozu sie gehört, zum Beispiel „Jugendarbeitsschutzgesetz, für Jugendliche“ oder „Schutzgesetze für Erwachsene“. Die Übungen in der Datenbank bleiben unverändert.
- **Nicht im Test, weil nicht auf dem Stoffzettel:** Freie Berufswahl, Schwerbehinderte Arbeitnehmer, „Welches Gesetz ist das?“ (fragt auch Schwerbehinderung ab), BBiG Lektion 3 (Ausbildungsvertrag und Kündigung). Die Lektionen bleiben in ihren Bereichen.
- Die Karte steht im Prüfungs-Training bis einschließlich 15.12. und verschwindet danach von selbst. Eine weitere Schulaufgabe braucht nur einen neuen Eintrag in `SCHULAUFGABEN`.

## Nicht abgefragt (auf dem Blatt unklar)

- „Fort- und Weiterbildung“: Die Treppe nennt die Stufen über dem Abschluss „Weiterbildung“. Nach der Erklärung oben auf demselben Blatt wäre zum Beispiel die Meisterin der Hauswirtschaft eine Fortbildung (sie baut auf dem Beruf auf). Die App ordnet die Stufen deshalb keiner der beiden Arten zu.
- Ausbildungsordnung: Der Stoffzettel verlangt 4 Inhalte, das Blatt nennt 5. Die App lehrt die 5 und fragt „Nenne vier“.
- BBiG S. 3: Amelies Antworten auf „Nennen Sie drei Bereiche, die das BBIG regelt“ stammen aus der Liste zum Ausbildungsvertrag. Die App lehrt als Bereiche die Liste von S. 1 („Das BBiG regelt unter anderem folgende Bereiche“).

## In die App bringen

1. Pull Request mergen (Code, Themen, Lektions-Dateien, Tests). Ohne die Daten zeigt die Probe-Schulaufgabe nur die Punkte, deren Lektionen es schon gibt.
2. Danach das SQL in Supabase ausführen: 2 Themen und 5 Lektionen mit 41 Übungen einfügen. Nichts wird geändert oder gelöscht, mehrfach ausführbar. Lokal (PGlite) getestet: Vom Live-Stand (64 Themen, 922 Lektionen, 8816 Übungen, Prüfsumme 58f6c380…) aus ist das Ergebnis in allen 66 Themen gleich dem Repo, ein zweiter Lauf ändert nichts.
