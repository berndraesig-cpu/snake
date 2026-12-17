# Snake Arena

Ein Snake-Spiel mit einer Supabase-Highscore-Tabelle. Nach jeder verlorenen Runde wird der Score gespeichert; die Startseite lädt immer die zehn besten Einträge direkt aus `highscores`.

## Lokal starten

1. `cp .env.example .env.local`
2. `npm install`
3. Führe die SQL-Datei unter `supabase/migrations/20261217000000_create_highscores.sql` im **Supabase SQL Editor** aus.
4. `npm run dev`

Die Frontend-Umgebungsvariablen enthalten ausschließlich die Projekt-URL und den Publishable Key. Ein Service-Role-Key wird nicht verwendet.

## RLS / Policies

RLS ist aktiviert: Anonyme und angemeldete Clients dürfen alle Highscores lesen und neue Einträge einfügen; weil es absichtlich keine `UPDATE`- oder `DELETE`-Policy gibt, können sie nichts ändern oder löschen.

## Test: Löschen muss scheitern

Lege nach der Migration kurz einen Testscore über das Spiel an und führe im Terminal aus:

```bash
curl -i -X DELETE \
  'https://xajqoqggwtnzwmilpamo.supabase.co/rest/v1/highscores?name=eq.DEIN-TESTNAME' \
  -H 'apikey: DEIN_PUBLISHABLE_KEY' \
  -H 'Authorization: Bearer DEIN_PUBLISHABLE_KEY'
```

Erwartung: Ein `401`/Berechtigungsfehler; der Score bleibt im Table Editor bestehen. (Den Testeintrag kannst du anschließend als Admin im Table Editor entfernen.)
