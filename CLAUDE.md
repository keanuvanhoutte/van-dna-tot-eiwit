# Dogma — afspraken voor elke sessie

## Niveaucontrole (verplicht na tekst- of figuurwerk)

De app heeft drie niveaus: **hobby** (geen vakjargon), **secundair** (vaktermen van het middelbaar, geen universitair detail) en **hoger** (vaktaal, geen verkleinwoorden). Heb je een animatie toegevoegd of teksten, labels of figuren aangepast? Voer dan vóór je commit uit (vanuit de projectmap):

```
py -3.12 tools/niveau-check.py                 # alle animaties, NL en EN (± 30 s)
py -3.12 tools/niveau-check.py ifnb,mmp1       # enkel jouw animaties
```

- **0 nieuwe meldingen** (afsluitcode 0): in orde.
- **Nieuwe meldingen**: los ze op in de laag van dat niveau, niet in de scène:
  - hobby: teksten in `shared/simple/<tak>.js`, figuurlabels in `shared/simple/labels-fix.js` (`'id|origineel': 'nieuw'`, `''` = verbergen);
  - secundair: teksten in `shared/simple/<tak>.js`, figuurlabels in `shared/simple/labels-sec.js`;
  - hoger: teksten in `shared/pro/<tak>.js` (`steps`), figuurlabels in `labels` van datzelfde bestand.
- Een melding die bewust zo blijft: zet de regel uit de uitvoer in `tools/niveau-check-ok.txt` (formaat staat bovenaan dat bestand). `--alles` toont ook de gekende meldingen.
- Het script verandert niets aan de app; het start zelf een server en een headless browser en sluit ze af. De regels staan bovenaan `tools/niveau-check.html`.
