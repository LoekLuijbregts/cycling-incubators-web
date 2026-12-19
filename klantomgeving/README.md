# Klantomgeving Cycling Incubators

Eenvoudige website (geen build nodig) waarin klanten inloggen, de documenten online invullen en later aanpassen,
akkoord geven en hun maandrapporten lezen. Beheer ziet alle klanten.

Tweetalig (NL/EN, knop rechtsboven). Teksten staan in `docs.js` (Nederlands) en `en.js` (Engelse vertaling per Nederlandse tekst).
Zoekmachines worden buitengesloten (`noindex`, `robots.txt`, `_headers`).
Adres: portal.cyclingincubators.com

Documenten komen uit de tien ontwerpen: vragenlijst, opdrachtbrief, voorstel/akkoord, startlijst, toegangslijst, contentplan, maandrapport.
De velden staan in `docs.js` (gegenereerd uit de PDF-ontwerpen). Pas daar teksten aan.

## Lokaal bekijken (demo-modus)
    python3 -m http.server 8000     # open http://localhost:8000
Zonder Supabase-gegevens in `config.js` blijft alles in je eigen browser.

## Live zetten
1. Maak op supabase.com een project, kies een **EU-regio**.
2. Plak `supabase/schema.sql` in de SQL Editor en voer uit.
3. Authentication > Providers > Email: zet "Allow new users to sign up" **uit**. Nodig klanten uit via Authentication > Users > Invite.
4. Log eenmaal in en voer uit: `update profiles set is_admin = true where email = 'loek@cyclingincubators.com';`
5. Zet `SUPABASE_URL` en de **anon** key in `config.js` (de anon key mag openbaar, de rijbeveiliging in het schema regelt de toegang).
6. Authentication > URL Configuration: zet je Netlify-adres als Site URL en redirect.
7. Deploy deze map op Netlify (publish directory: `/`, geen build command).
8. In de site: Beheer > Nieuwe klant, daarna "Gebruiker koppelen" aan het e-mailadres van de klant.

## Privacy
Klantantwoorden zijn bedrijfsgegevens. Gebruik een EU-regio, geef alleen uitgenodigde gebruikers toegang en neem het gebruik van de omgeving op in je algemene voorwaarden en verwerkersafspraken.

## Inloggen controleren

Voer vanuit de repository-root `node --test tests/portal-auth.test.mjs` uit. De regressiecontrole gebruikt synthetische profielen en controleert onder meer een beheerder die meerdere profielen mag zien: de portal moet altijd het eigen profiel selecteren. Een profielophaalprobleem toont een herstelmelding en start geen nieuwe inloglus.

## Handig
- Beheer > Voorbeeldklant aanmaken: klant met voorbeeldantwoorden om te laten zien.
- Beheerder ziet op het overzicht 'Kopieer alle antwoorden als tekst', om zelf in ChatGPT of Claude te plakken (geen API-kosten).
- Nieuwe vragen: voeg ze onderaan toe, anders schuiven bestaande antwoorden naar de verkeerde vraag.

## Nog niet gebouwd
Dashboard met cijfers, downloads van foto's en een winkel. De basis (inloggen, klant, rechten) staat er al voor.
