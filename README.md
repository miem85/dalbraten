# Dalbråten
Webbplats för hästuppfödning, hästprofiler och ridhus i Munkfors.

## Struktur och publicering
- index.html och övriga HTML-sidor direkt i projektroten.
- css/ – gemensam responsiv design.
- js/ – mobilmeny, hästfilter och bokningsfunktion.
- images/ – vektorlogotyper, favicon och bilder i WebP/JPEG.
- fonts/ – lokala typsnitt med licenser.
- production/ – PHP-kod och guide för direkt e-post vid skriven servermiljö.

Öppna index.html i VS Code med Live Server. På GitHub Pages: välj Deploy from a branch, main, /(root). Ingen byggprocess behövs.

## Bokning
Standardläget `mailto` i js/config.js skapar ett mejl med besökarens bokningsförfrågan. Besökaren öppnar sitt e-postprogram och skickar meddelandet själv, eller kopierar texten. Ingen bokning bekräftas automatiskt. För direkt e-post via PHP, se production/README.md.

## Grafisk profil
Plommon #56364F, mörk plommon #382531, skogsgrön #33473C, varm gräddvit #F7F3EA, dämpat guld #B69A68, mörkbrun #302820.
Typsnitt: Cormorant Garamond och Jost. Logotyperna är vektoriserade SVG-filer.

## Driftsättning
Kontrollera med ägarna att kontaktadress, uthyrningsinformation, bildrättigheter och integritetstext stämmer överens med verksamheten. Webbplatsen anger därför inga obekräftade priser eller aktuella hästannonser.
