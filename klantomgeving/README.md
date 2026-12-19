# Klantomgeving Cycling Incubators

Werkruimte voor de samenwerking met Loek (geen build nodig). De klant ziet één volgende stap,
werkt aan een concreet aanbod, vraagt feedback en bereidt een eerste gesprek voor.
De afspraken met Loek en de oude brondocumenten blijven afzonderlijk beschikbaar. Beheer ziet alle klanten.

## Werkruimte-preview

- `#/aanbod`: aanbodtekst met doelgroep, probleem, oplevering, beoogde waarde, prijs en grenzen. De voorvertoning verandert direct mee; tekst is kopieerbaar.
- `#/gesprek`: potentiële opdrachtgevers en een bewerkbaar eerste bericht op basis van het aanbod.
- Feedback: de klant bewaart een vraag; Loek kan een reactie toevoegen en het aanbod als besproken markeren. Dit zijn werkstatussen, geen formeel akkoord of automatische e-mailmelding.
- `#/afspraken`: bestaande opdrachtbrief en verwijzing naar het voorstel/akkoord, apart van het aanbod dat de klant zelf verkoopt.
- `#/documenten`: bestaande documenten als uitklapbare achtergrond, met behoud van hun veldsleutels.

Nieuwe gegevens staan in de bestaande tabel `responses` onder `doc_key = werkruimte`. Geen migratie nodig.
Opslag gebruikt dezelfde klantafbakening als bestaande antwoorden. De feedbackvelden en werkstatussen zijn niet apart afgeschermd op databaseniveau en vormen geen auditlog. Gelijktijdig bewerken van hetzelfde veld kent nog geen conflictcontrole.

Tweetalig (NL/EN, knop rechtsboven). Teksten staan in `docs.js` (Nederlands) en `en.js` (Engelse vertaling per Nederlandse tekst).
Zoekmachines worden buitengesloten (`noindex`, `robots.txt`, `_headers`).
Adres: portal.cyclingincubators.com

Documenten komen uit de tien ontwerpen: vragenlijst, opdrachtbrief, voorstel/akkoord, startlijst, toegangslijst, contentplan, maandrapport.
De velden staan in `docs.js` (gegenereerd uit de PDF-ontwerpen). Pas daar teksten aan.

## Lokaal bekijken (demo-modus)

Vanuit de repository-root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory klantomgeving
```

Open http://127.0.0.1:8000/demo.html. Deze aparte ingang gebruikt uitsluitend fictieve gegevens van Studio Noord en lokale browseropslag (`ci_workspace_demo_v2_*`), ook als `config.js` is ingevuld. Er wordt geen Supabase-client aangemaakt. Met de demoknop wissel je tussen klant en Loek. `Herstel voorbeeld` zet alleen deze demogegevens terug. Het voorbeeld is geen echt klantresultaat.

`index.html` blijft de normale ingang met Supabase-login. Nieuwe vormgeving eerst beoordelen via de Git/Netlify deploy preview op `/demo.html`; pas na akkoord samenvoegen naar `main`, dat de productiepublicatie start.

### Privéprofielen in de preview

`Laad privéprofielen` leest een lokaal JSON-bestand via de browser File API. Het bestand wordt niet geüpload. De inhoud wordt gevalideerd en uitsluitend in lokale demo-opslag gezet. De profielkiezer is beschikbaar in beide demorollen en bewaart de keuze na herladen. `Herstel dit profiel` herstelt alleen het gekozen profiel; andere profielen blijven behouden.

Het bundelformaat is `version: 1` met maximaal tien `profiles`. De validator staat in `demo-profiles.mjs`; de tests bevatten alleen een fictieve fixture. Een profiel bevat context en peildatum, afspraken, bronlinks, eigen conceptteksten en brongebonden terugblik. Historische akkoorden worden alleen weergegeven: import maakt geen accounts, juridische akkoorden of Supabase-rijen aan. Externe bronlinks openen pas na een klik.

Vertrouwelijke profielbestanden horen buiten de repository en publicatiemap. Wie alleen de previewlink heeft, krijgt Studio Noord te zien; privéprofielen zijn alleen beschikbaar in de browser waarin ze geladen zijn. Op een ander apparaat of in een andere browser moet het private bestand opnieuw worden geladen. Gebruik een vertrouwde browser op een eigen apparaat voor lokale klantgegevens.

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

Voer vanuit de repository-root `node --test tests/portal-auth.test.mjs tests/portal-workspace.test.mjs tests/portal-profiles.test.mjs` uit. De controles gebruiken synthetische profielen en toetsen profielselectie, foutafhandeling, overname van oude input, werkstatussen, tekstuitvoer en de grenzen van profielimport.

Browsercontrole uitgevoerd op de lokale demo: aanbod bewerken, bewaren na navigatie/herladen, eigen bericht bewaren, aanbod kopiëren, feedback vragen, wisselen naar Loek, reactie bewaren, markeren als besproken en teruglezen als klant. Desktop en 390px mobiel bekeken. Schrijfacties met echte klantaccounts en gelijktijdige bewerking zijn nog niet getest.

## Handig
- Beheer > Voorbeeldklant aanmaken: klant met voorbeeldantwoorden om te laten zien.
- 'Kopieer alle antwoorden als tekst' staat bij Bronnen & documenten, om zelf in ChatGPT of Claude te plakken (geen API-kosten).
- Nieuwe vragen: voeg ze onderaan toe, anders schuiven bestaande antwoorden naar de verkeerde vraag.

## Nog niet gebouwd
Automatische inhoud met AI, gekoppelde statistieken, automatische maandrapporten, downloads van foto's en een winkel. Het eerste bericht gebruikt een vast tekstsjabloon met eigen invoer; het wordt niet automatisch verstuurd. Rapporten worden nog door Loek ingevoerd. Feedback aanvragen verstuurt nog geen notificatie.
