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

Führe im Supabase SQL Editor nach der Migration aus (der Testeintrag muss danach bestehen bleiben):

```sql
insert into public.highscores (name, punkte) values ('RLS-Löschtest', 1);
set local role anon;
delete from public.highscores where name = 'RLS-Löschtest';
```

Erwartung: Die Abfrage wird wegen fehlender `DELETE`-Berechtigung abgewiesen. Alternativ zeigt die Browser-Konsole bei einem Versuch über den Publishable Key einen Fehler. (Den Testeintrag kannst du anschließend als Admin im Table Editor entfernen.)
