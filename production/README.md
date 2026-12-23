# Aktivera bokningsformuläret på det riktiga webbhotellet

Standardläget skapar ett e-postutkast hos besökaren, som själv skickar det. För automatisk e-post från själva webbplatsen krävs en PHP-server med e-postfunktion.
Formuläret är byggt som en bokningsförfrågan, inte ett automatiskt bokningssystem.

1. Säkerhetskopiera nuvarande webbplats. Kontrollera att webbhotellet stöder PHP 8.1+ och kan skicka utgående e-post. Kopiera HTML-filerna samt mapparna css, js, images och fonts till en testmapp; behåll samma struktur.
2. Kopiera `production/booking.php` till webbrotens testmapp, intill `ridhus.html`. Filen ska aldrig serveras som råtext. Lägg inte hemligheter i JavaScript, Git eller publika kataloger.
3. Konfigurera följande miljövariabler i webbhotellets serverinställningar:
   - `DALBRATEN_MAIL_TO` = korrekt bokningsadress, nuvarande hemsida anger kjell@dalbraten.se.
   - `DALBRATEN_MAIL_FROM` = en bekräftad avsändaradress på domänen som webbhotellet tillåter.
   - `DALBRATEN_USE_PHP_MAIL=1` om deras webbhotell stöder PHP mail(), **eller** `DALBRATEN_RESEND_API_KEY` för en verifierad Resend-domän (kräver PHP cURL). Ingen ny betaltjänst krävs om webbhotellets e-postfunktion fungerar. SPF/DKIM/DMARC bör kontrolleras för avsändaren.
   - `DALBRATEN_RATE_DIR` = privat katalog utanför webbrot, skrivbar av PHP. Rensa äldre spärrfiler regelbundet.
4. Redigera `js/config.js` till `window.DALBRATEN_BOOKING_MODE = "server";` först när server och integritetsinformation är färdiga.
5. Kontrollera mottagaradressen med ägarna och gör ett godkänt test från testmappen. Kontrollera både mottagarens inkorg och Svara-funktionen. Ett lyckat PHP/mail-svar betyder att mejlet accepterats för leverans, inte att det säkert nått inkorgen.
6. Bekräfta priser/aktuella hästar, fotografiernas publiceringsrättigheter och bekräfta och vid behov komplettera integritetssidan innan livepublicering. Gör därefter en kontrollerad publicering av hela webbplatsen.

Formuläret validerar uppgifter både i webbläsaren och servern, använder fast mottagaradress och Reply-To, innehåller ett osynligt spamfält och frekvensbegränsning per anslutningsadress. Inga bokningsdata lagras i en databas. Vid offentlig drift rekommenderas ytterligare webbhotellsbaserat botskydd och övervakning med hänsyn till personuppgifter. E-post är inte ett automatiskt beläggningsschema.
