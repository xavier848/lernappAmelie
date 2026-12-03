# Englisch: Simple Present und Present Progressive (03.12.2026)

Mama hat am 03.12. in der WhatsApp-Gruppe „LernApp Amelie“ die neuen Englisch-Blätter geschickt („Simple Present und Present Progressive“, „When Do We Use These Tenses?“, „Compare These Sentences!“, die Signalwörter aus dem Heft) und drei Seiten aus dem Grammatikbuch (S. 28 Simple Present, S. 29 Frage und Verneinung, S. 30 Present Progressive). Ihr Wunsch: die Blätter als Übungen, und die Grammatik so, „dass Amelie eine Art Grammatiklexikon oder Nachschlagewerk hat, in dem sie bei Bedarf immer wieder nachschauen kann“.

## Neue Lektionen im Thema „Englisch in der Schule“

| Lektion | Inhalt | Blatt |
|---|---|---|
| 14 Simple Present: Das passiert immer wieder | Formen mit s/es, drei Fälle (Gewohnheit, Tatsache, Fahrplan), Signalwörter | Blatt S. 1 Aufgabe 1, Tabelle, Heft, Buch S. 28 |
| 15 Present Progressive: Das passiert gerade | am/is/are + ing, „staff = are“, Signalwörter | Blatt S. 1 Aufgabe 1, Tabelle, Compare, Heft |
| 16 Simple Present oder Present Progressive? | Vergleich, Satzanfänge aus „Write about yourself“ | Blatt S. 1 Aufgabe 2, S. 2 Aufgabe 3, Compare, Tabelle |
| 17 Die Geschichte von Lisa | jede Lücke der Geschichte einzeln | Blatt S. 2 Aufgabe 4 |

Bei der Geschichte (nicht korrigiert) hat Amelie nach „right now“, „at the moment“ und „this week“ das Simple Present genommen (helps, sets, prepare) und bei „are wait“ das ing vergessen. Lektion 17 übt genau diese Lücken. Ihre eigenen Sätze aus „Write about yourself“ kommen nicht in die App.

Die neuen Lektionen hängen hinten an (sort 14 bis 17), wie die Blätter im Unterricht nacheinander kamen. Amelie steht in diesem Thema am 03.12. bei Lektion 8. Soll sie die neuen früher bekommen, rücken sie per `sort` vor (siehe CONTENT_FORMAT.md, Brücken-Lektionen).

## Grammatik zum Nachschlagen

Auf der Themenseite gibt es unter „Vokabeln üben“ die Karte „Grammatik nachschlagen“ (`/grammatik/englisch-schule`). Vier Kapitel, gegliedert wie die Buchseiten:

1. Simple Present (Buch S. 28): Beispielsätze, Formen, So bildest du es (s, es nach s/sh/ch/x/z), Wann nimmst du es?, Signalwörter
2. Simple Present: Frage und Verneinung (Buch S. 29): do/does, don't/doesn't, Fragen mit what und who
3. Present Progressive (Buch S. 30): Formen, Bildung, Anwendung, Kurzformen, Frage und Verneinung, Signalwörter
4. Simple Present oder Present Progressive? (Blätter vom 3.12.)

In eigenen Worten statt Fotos der Buchseiten: Auf dem iPhone 13 mini wären die Fotos schlecht lesbar, jede Beispielkarte hat so einen Vorlese-Knopf, und die App ist öffentlich erreichbar. Die Beispiele kommen, wo es geht, von Amelies Blättern. Die y-Regel und die Schreibregeln von Buchseite 44 fehlen absichtlich: Die Seite liegt nicht vor. Die Grammatik geht mit der App aus (`content/grammatik/englisch-schule.json`, `lib/grammatik.ts`), in der Datenbank steht nichts davon.

## In die App bringen

1. Pull Request mergen. Damit ist die Grammatik live.
2. Danach das SQL in Supabase ausführen: 4 Lektionen mit 37 Übungen im Thema „Englisch in der Schule“ einfügen. Nichts wird geändert oder gelöscht, mehrfach ausführbar. Lokal (PGlite) getestet vom Live-Stand (Prüfsumme `58f6c380…`) aus. Ist vorher die PuG-Schulaufgabe live gegangen, ist die Prüfsumme davor eine andere; das Thema „Englisch in der Schule“ ist davon nicht betroffen.
