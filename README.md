# Curling Montfoort app

Web-app voor Curling Montfoort (twee banen bij Boer Hans): een virtuele spelleider die groepen op weg helpt.

- Productie: https://deruiter-lab.github.io/Curling-Montfoort/ (repository `Curling-Montfoort`)
- Test: https://deruiter-lab.github.io/Curling-Montfoort-app-test/ (repository `Curling-Montfoort-app-test`)

- **Speluitleg**: snelstart-regels (6 kaartjes) en complete spelregels met geanimeerde telvoorbeelden en roller-animaties.
- **Toernooi starten**: teamindeling, toernooischema (iedereen tegen iedereen, poules per baan met finales, husselvorm), scorehulp per wedstrijd en automatische stand.

## Gebruik

Open de app via het webadres hierboven. Op een telefoon kun je hem via *Zet op beginscherm* als app installeren; na het eerste bezoek werkt hij ook zonder internet. Gegevens (teams, uitslagen) worden alleen op het eigen apparaat bewaard.

Gepubliceerd met GitHub Pages (Settings → Pages → *Deploy from a branch*, branch `main`, map `/`).

## Testomgeving

Nieuwe versies gaan eerst naar de repository `Curling-Montfoort-app-test` (adres met `-test`). Dezelfde code herkent dat adres: geel TEST-label, eigen opslag en eigen offline-cache. Na akkoord gaat exact dezelfde code naar de productie-repository `Curling-Montfoort`. Het versienummer staat alleen in `sw.js` (`VER`); `build.py` zet het in de app.

## Opbouw

- `index.html` – de gebouwde app (één bestand, plus de afbeeldingen in `img/`).
- `audio/` – ingesproken fragmenten (Azure-stem nl-NL-FennaNeural, tempo +8%, toonhoogte +6%).
- `src/` – de bronbestanden:
  - `template.html` – opmaak, opzet/teams/schema/stand en navigatie
  - `engine.js` – rekenkern: varianten, schema's en stand
  - `spelen.*` – introductiescherm, snelstart-regels en scorehulp
  - `regels.*` – complete spelregels met animaties
  - `build.py` – voegt alles samen tot `index.html` (`cd src && python3 build.py`)

## Spelregels en toernooiregels (kort)

- Winnende steen 2 punten, elke volgende steen van dezelfde kleur op rij +1 (max. 5).
- Eerste beurt begint geel; daarna de winnaar van de beurt; bij geen punten begint wie deze beurt begon; na een roller begint wie de roller gooide.
- Roller: beurt stopt, tegenpartij krijgt 2 punten (4 bij de laatste steen).
- Stand: winst 3, gelijk 1, verlies 0; daarna doelsaldo, totaal stenenpunten, onderling resultaat.
