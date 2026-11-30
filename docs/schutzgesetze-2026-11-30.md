# Schutzgesetze für Arbeitnehmer (30.11.2026)

Mama hat am 30.11. über Xavier vier Blätter geschickt: „Schutzbestimmungen für Arbeitnehmer im Überblick“ (GGSD Bildungszentrum Ingolstadt, Politik und Gesellschaft, Seite 1 bis 4). Ob dazu eine Abfrage in der Schule kommt, ist offen. Ihre Wünsche:

- Amelie soll die Inhalte in kleinen Lerneinheiten wiederholen und festigen.
- Die Fragen sollen ganz einfach sein. Es kommt nur dran, was auf den Blättern steht. Nichts dazu, nichts schwerer formuliert.
- Nicht mit dem Jugendarbeitsschutzgesetz vermischen. Jetzt geht es um die Schutzgesetze für erwachsene Arbeitnehmer.
- Ein eigener Lernbereich in der App.

## Wo es in der App steht

| Wo | Was |
|---|---|
| Startseite, „Bereiche“ | Neuer Bereich „🛡️ Schutzgesetze für Arbeitnehmer“ direkt unter „🦺 Arbeit & Sicherheit“. Das Jugendarbeitsschutzgesetz bleibt in „Arbeit & Sicherheit“. |
| `/bereich/schutzgesetze` | Ein Thema je Überschrift auf den Blättern, dazu eine Wiederholung. |

| Thema | Slug | Lektionen | Blatt |
|---|---|---|---|
| ⏰ Arbeitszeitgesetz | `arbeitszeitgesetz` | Arbeitszeit am Tag · Ruhepausen und Ruhezeit · Samstag, Sonntag und Feiertag | Seite 1 und 2 |
| 🤰 Mutterschutzgesetz | `mutterschutzgesetz` | Schutzfrist und Mutterschaftsgeld · Verbotene Arbeiten und Mutterschutzlohn | Seite 2 und 3 |
| ♿ Schwerbehinderte Arbeitnehmer | `schwerbehinderte-arbeitnehmer` | Schutz für schwerbehinderte Arbeitnehmer | Seite 3 |
| 🏝️ Bundesurlaubsgesetz | `bundesurlaubsgesetz` | Wie viel Urlaub? · Krank im Urlaub | Seite 3 und 4 |
| 🩹 Entgeltfortzahlungsgesetz | `entgeltfortzahlungsgesetz` | Lohn bei Krankheit: 6 Wochen · Danach: Krankengeld | Seite 4 |
| 🔁 Schutzgesetze wiederholen | `schutzgesetze-wiederholen` | Welches Gesetz ist das? · Kleine Prüfung: Urlaub, Krankheit und Lohn | alle |

12 Lektionen mit zusammen 82 Übungen, 6 bis 8 je Lektion. Jede Lektion beginnt mit einem Lernzettel und endet mit einer leichten Übung.

## Entscheidungen

- **Eigener Bereich statt Thema in „Arbeit & Sicherheit“.** Die Startseite nennt die großen Gruppen „Bereiche“, und Mama wollte ausdrücklich einen eigenen Lernbereich. So steht nichts direkt neben den Jugendarbeitsschutz-Lektionen.
- **Ein Thema je Gesetz.** Die Themen heißen wie die Überschriften auf den Blättern. Kein Thema hat mehr als 3 Lektionen, deshalb greift die Themen-Pause des Lernflusses (Regel B: Pause nach 3 Lektionen am Stück im selben Thema) nie mitten in einem Gesetz. `lib/lernfluss.ts` bleibt unverändert.
- **Nur Inhalte der 4 Blätter.** Jede Angabe der Blätter kommt in mindestens einer Übung dran. Zahlen aus den Jugendarbeitsschutz-Lektionen (12 Stunden Ruhezeit, 60 Minuten Pause, 4,5 Stunden, 25/27/30 Werktage) kommen nirgends vor, auch nicht als falsche Antwort. `lib/schutzgesetze-inhalt.test.ts` prüft das.
- **Leicht statt anspruchsvoll.** Abweichend von Grundprinzip 8 in `CONTENT_FORMAT.md` (Abschluss-Niveau) sind die Fragen bewusst einfach: Lücken ergänzen, Zahl eintippen, zuordnen, Richtig/Falsch. Nur wenige kleine Anwendungsfragen, alle direkt vom Blatt („Eine Pflegerin im Krankenhaus arbeitet am Sonntag. Darf sie das?“).
- **Wörter erklärt, nicht abgefragt.** Die Lernzettel erklären schwere Wörter in einem kurzen Satz: höchst zulässig, grundsätzlich, Gastronomie, Verkehrswesen, werdende Mutter, ungeboren, freiwillig, Beschäftigungsverbot, individuell, Keimbelastung, Akkordarbeit, einstellen, zusätzlich, zustimmen, Anspruch, ärztliches Attest, nachholen, Arbeitsunfähigkeitsbescheinigung, unverschuldet, maximal. Diese Erklärungen werden nicht abgefragt.
- **„Kleine Prüfung“ wie Mamas Übungsblatt.** Die zweite Wiederholung folgt dem Blatt „Kleine Prüfungseinheit: Urlaub, Krankheit und Entgeltfortzahlung“: Lückentext mit den Wörtern Arbeitgeber, 6 Wochen, Attest, Krankenkasse, Krankengeld, dann Richtig/Falsch und kurze Fragen.

## Bewusst weggelassen

Mama hat außer den 4 Blättern noch ein Plakat, eine Mitschrift und zwei Übungsblätter geschickt. Was nur dort steht, ist nicht in der App:

- 12 Wochen Schutzfrist nach Früh- oder Mehrlingsgeburt (Plakat)
- „Schwangere und stillende Frauen“ (Plakat)
- Mutterschutzlohn = durchschnittlicher bisheriger Verdienst (Plakat)
- Urlaub wird in der Regel zusammenhängend genommen (Plakat)
- Plakat: „4 Wochen (= 20 Werktage)“. Auf Blatt 3 stehen 24 Werktage bei der 6-Tage-Woche und 20 bei der 5-Tage-Woche. Die App folgt dem Blatt.
- Übungsblatt „Kleine Prüfung“: „Wie lange darf man krank sein?“ (passt zu keiner Angabe der Blätter) und „Wohin geht man mit der Krankmeldung? Zur Krankenkasse“ (steht nicht auf den Blättern)
- Übungsblatt „Kleine Prüfungseinheit“: „Die Krankheitstage kann man später nachholen.“ Auf Blatt 4 steht „Diese Urlaubstage kann man später nachholen.“ Die App folgt dem Blatt.

## In die App bringen

1. Code mergen (Bereich in `lib/categories.ts`, Themen in `content/topics.json`, Lektionen unter `content/lessons/<thema>/`). Ohne Daten in Supabase zeigt die App den Bereich noch nicht an, weil leere Bereiche weggelassen werden.
2. Danach die 6 Themen, 12 Lektionen und 82 Übungen in Supabase einfügen. Der Admin-Import (`/admin/inhalte`) reicht dafür nicht, weil er keine neuen Themen anlegt. Wege: Supabase MCP (Weg A in `CONTENT_FORMAT.md`) oder ein SQL-Skript im SQL-Editor von Supabase, das nur einfügt (`on conflict (slug) do nothing`, Übungen nur zu neu angelegten Lektionen).
3. Erst in dieser Reihenfolge erscheint der Bereich nie in „Weitere Themen“.

## Geprüft

- `npx tsx scripts/seed.ts --check`: alle Inhalte gültig (60 Themen, 899 Lektionen).
- Lokale Vorschau mit Testdaten statt Supabase (Playwright ersetzt jede Supabase-Anfrage, nichts erreicht die echte Datenbank): Startseite vorher/nachher, Bereichsseite, Themenseite, Lernzettel und alle 82 Übungen einmal geöffnet, ohne Fehler.
