# Fixlijst
- [x] Niet alles is mooi in beeld: delen van figuren en tekst vallen buiten het scherm (bv. nucleolus) | pagina: alle scènes | verwacht: in elke stap valt alle tekst en elke relevante figuur volledig binnen het beeld, op pc en gsm
- [x] Een structuur licht op als je erover gaat, maar is niet altijd klikbaar | pagina: alle scènes | verwacht: alles wat oplicht is klikbaar en opent die structuur in detail (scène of uitlegkaart)
- [x] Overzichtsscènes (bv. de cel) spelen een verhaal met inzoomen; dat stoort | pagina: /app/index.html?scene=cel (en andere overzichten) | verwacht: een overzicht toont het hele beeld met een korte uitleg, zonder inzoomen tijdens de animatie; verhaalanimaties enkel in de detailscènes
- [x] De startpagina maakt onderscheid tussen verhaal 1 en verhaal 2, terwijl beide in hetzelfde hoofdmenu (de cel) uitkomen | pagina: / | verwacht: één ingang; de keuze (virus, signaalmolecule, …) maak je in de cel zelf
- [x] Het signaalverhaal brengt je naar een andere, "verse" cel | pagina: /app/index.html?scene=signaal | verwacht: vanuit de cel zoom je in op het membraan van diezelfde cel, zonder een nieuwe cel te tekenen
- [x] De overgang tussen twee animaties is abrupt | pagina: alle scène-overgangen | verwacht: een veel vloeiendere overgang: inzoomen op het aangeklikte onderdeel en zacht overvloeien naar de volgende animatie
- [x] De uitleg is te diepgaand; zonder voorkennis van elk domein is het verhaal moeilijk te volgen | pagina: ondertitels + uitlegpaneel | verwacht: ondertitels in eenvoudige taal; het uitlegpaneel begint met een korte, toegankelijke samenvatting; de diepgang blijft beschikbaar maar staat niet meer standaard open
- [x] De afspeelbediening is niet intuïtief (9 knoppen voor stap/hoofdstuk, ⏸ en Auto overlappen, tijdlijn zonder namen) | pagina: alle scènes (onderstrook + bovenbalk) | verwacht: voorstel B "videospeler": ▶/⏸ = vanzelf verder / blijf bij deze stap (stap herhaalt); tijdlijn in benoemde stukken (één per stap, klikbaar); ‹ › voor vorige/volgende stap; hoofdstukken enkel bovenaan, met de namen van vorig/volgend hoofdstuk; op de laatste stap wordt de verder-knop "Volgend hoofdstuk: …"; snelheid in een ⚙-menu; aparte Auto-knop weg
- [x] Ondertitels zijn nog te moeilijk (te veel vaknamen tegelijk) | pagina: alle scènes | verwacht: per stap één korte zin in gewone taal (hooguit ~2 korte zinnen), hooguit één nieuwe vakterm en die meteen uitgelegd; titels zeggen wat er gebeurt ("Het DNA gaat open"), geen vaknaam ("Promoter escape"); niveau zoals de voorbeelden in https://claude.ai/artifact/1vnDw5ToRHCEoRj17g71cv; NL en EN
- [x] Uitlegpaneel nog te moeilijk | pagina: uitlegpaneel (alle knopen) | verwacht: "In het kort" = 2–3 eenvoudige zinnen; vaktermen in het kort-blok onderlijnd en aantikbaar voor een uitleg van één zin; de diepere inhoud blijft beschikbaar onder een dichtgeklapte laag "Voor wie meer wil"

## Fix-ronde 04-11-2026 — bacterie-route op de standaard van de rest van de app
- [x] Te kleine tekst in bacteriescènes (tools/text-check: 36 teksten < 13 px op 1000 px; mens: 0) | pagina: bgen st. 3 en 8, btrp, bterm, bmrna, breplicatie st. 3 | verwacht: text-check meldt 0 kleine teksten voor alle bacteriescènes — **na: 0 (was 36)**
- [x] Kaders en tekst half buiten beeld (tools/clip-check) | pagina: bgen st. 2, 4, 5, 6; bmrna st. 3, 4 | verwacht: clip-check meldt niets voor de bacteriescènes — **na: 0 (was 26); totaal app 91 → 65, de rest zijn menselijke scènes**
- [x] Bijna lege of plots donkere beelden bij een stapovergang (tools/blank-check) | pagina: bmrna st. 5 en 6, btrp st. 3, breplicatie st. 1–2, bgen st. 3, bterm st. 4 | verwacht: blank-check meldt niets voor de bacteriescènes (geen zwarte schermen) — **na: 0 meldingen (was 11); overige 7 zijn menselijke scènes**
- [x] Wetenschappelijke correcties uit verificatieronde 6 nog niet zelf nagekeken | pagina: alle bacteriescènes + uitlegpaneel | verwacht: tweede, onafhankelijke controle bevestigt dat alle 23 punten juist verwerkt zijn — **na: 23/23 bevestigd; 3 restpunten (bterm.kort, bron Rho, lidwoord) ook opgelost**

## Fix-ronde 05-11-2026 — zijpad replicatie en herstel (tak 1)
- [x] Startpagina noemt nog "Fase 2" terwijl de zijpaden (fase 3) online komen | pagina: / | verwacht: fase-label klopt — **na: "Fase 3 · zijpaden in opbouw" / "Phase 3 · side paths in progress"**
- [x] Nieuwe scènes nagekeken op pc en gsm (375 px), NL en EN: origins, mmr, ber, ner, dsb, p53, herstel | verwacht: geen console-fouten, 3D laadt, startpagina en kaart tonen het zijpad — **na: 0 console-fouten; check.html 96·96·96, PROBLEMS (0)**
- [x] (vervalt 14-11-2026: de app is voor pc bedoeld, geen gsm-punt) Op een gsm zijn 2D-scènes met cam: FULL (herstel, ner, dsb) klein — dat geldt app-breed voor overzichtsbeelden zonder inzoom-camera, geen fout van dit zijpad; kandidaat voor de latere aanpassingen aan doorloop/weergave

## Fix-ronde 05-11-2026 — 3D-aanvulling tak 1 + zijpad eiwitlot (tak 2)
- [x] Tak 1 te weinig 3D | pagina: replisoom, telomeren, ner, dsb | verwacht: echte menselijke structuren — **na: 3D-stappen met 7PFO, 7QXA, 6RO4, 1JEY, 8BQ2; tak 1 nu 9/12 scènes met 3D**
- [x] Zijpad eiwitlot gebouwd en nagekeken (pc + 375 px, NL + EN) | verwacht: check/text/clip/blank 0 — **na: check 103·103·103 PROBLEMS (0), text 0, clip 0, blank 0, 0 console-fouten; verificatieronde 8: 11 correcties**
- [x] (14-11-2026: al opgelost in de bronnencontrole van 05-11-2026 — met een gelezen bron bevestigd of herschreven, zie docs/verificatie-ronde-8-eiwittargeting.md) Drie uitspraken niet met een bron in één stuk bevestigd (geen label = cytosol; kernlabel kan overal liggen; blaasjes behouden de oriëntatie) — standaard handboekkennis, gemarkeerd ⚠️ in docs/verificatie-ronde-8-eiwittargeting.md

## Fix-ronde 05-11-2026 — zijpad epigenetica (tak 3)
- [x] Woordkeuze botste: de genregulatie-scène noemt de enhancer "versterker" en de activator "schakelaar-eiwit", de nieuwe scènes noemden de enhancer "schakelaar" | pagina: enhancer, imprinting, lussen | verwacht: overal dezelfde term — **na: "versterker" in enhancer.js, imprinting.js, lussen.js, genome3.js, story.js; 0 keer "schakelaar" voor de enhancer**
- [x] Nieuwe scènes nagekeken | verwacht: check/text/clip/blank 0, geen console-fouten — **na: check 108·108·108 PROBLEMS (0); 0 console-fouten; verificatieronde 9 (o.a. ≈100 ingeprente genen, ≈15 % + 10 % variabel ontsnapt aan X-inactivatie)**
- [x] (14-11-2026: al bevestigd op 05-11-2026 met Park et al. 2026 en Fu et al. 2026, zie docs/verificatie-ronde-9-epigenetica.md) Twee handboekfeiten (X-inactivatie rond innesteling, Barr-lichaampje = inactieve X) niet met een gelezen bron bevestigd — gemarkeerd ⚠️ in docs/verificatie-ronde-9-epigenetica.md

## Fix-ronde 05-11-2026 — zijpad virussen (tak 4)
- [x] Console-fout "circle r: negative value (-12.1)" in viruskopie/assemblage: blaasje met binnenrand r − 13 terwijl het blaasje nog groeit | verwacht: geen console-fouten — **na: binnenrand begrensd op ≥ 0 (_corona.js); alle stappen van beide scènes doorgerekend (21 tijdstippen per stap): 0 negatieve stralen**
- [x] Nieuwe scènes nagekeken | verwacht: check/text/clip/blank 0 — **na: check 114·114·114 PROBLEMS (0); verificatieronde 10 (o.a. twee binnenkomstroutes, spacer 32 nt, geen burst size zonder bron)**

## Fix-ronde 05-11-2026 — zijpad RNA-lot (tak 5) + eindcontrole fase 3
- [x] Nieuwe scènes nagekeken | verwacht: check/text/clip/blank 0, geen console-fouten in een verse pagina — **na: check 118·118·118 PROBLEMS (0); text/clip/blank 0; 0 console-fouten; verificatieronde 11 (GENCODE 50: 35 885 lncRNA- tegenover 19 442 eiwitgenen; onzekerheden als onzeker geformuleerd)**
- [x] Woordkeuze: "druppels zonder membraan" zoals in mrnaafbraak, nucleolus en ribogenese (niet "vlies") — link mrnaafbraak → korrels toegevoegd
- [x] Eindcontrole fase 3: startpagina toont 5 zijpaden (NL/EN); 118 knopen · 118 scènes · 118 uitlegkaarten, PROBLEMS (0)
- [x] (14-11-2026: gsm vervalt, app is voor pc; 3D met de muis gedraaid en gezoomd, zie hieronder) Open voor later: 2D-overzichten klein op een gsm; 3D niet met de hand gedraaid

## Fase 4 · Diepte (06-11-2026) — uit POC 3 (poc/03-diepte) in de app gebouwd
- [x] Knop "Bekijk echt in 3D" / "View in real 3D" in de bovenbalk (app/real3d.js, stijl in app/app.css) | verwacht: alleen zichtbaar als de knoop een lokale PDB heeft (data/pdb) én de scène 2D is; paneel schuift met een CSS-fade over de figuur (achtergrond = paneelkleur, nooit zwart), afspelen pauzeert en loopt na sluiten verder — **na: zichtbaar bij 16 knopen (o.a. dnahelix, basenparing, dnavormen, trna, secundair, ramachandran, telomeren, bmrna); verborgen bij 3D-scènes (rnapol, bpol, …) en bij knopen zonder lokale PDB (ribosoom); nieuwe viewer per structuur, water/ionen verborgen, langste as liggend (PCA, starre draaiing; bewust gedraaide kopieën blijven zoals ze zijn), Cartoon/Stokjes/Bolletjes, keuzechips (dnavormen: 440D/1BNA/1DCG), titel "<knoop> · PDB XXXX", link naar de atlas (?id= als er een atlasitem is, anders ?pdb=), ✕ en Esc, focus naar ✕ en terug naar de knop, viewer past zich aan bij resize (ResizeObserver)**
- [x] Ingekorte kopieën (alleen Cα/P) tonen niets als cartoon | verwacht: toch een beeld — **na: automatisch één bolletje per bouwsteen + uitleg in de voetregel; atoomniveau dan uitgeschakeld met reden**
- [x] Atoomniveau-schakelaar (app/atomic.js, port van tab B) | verwacht: echte DSSP-energie i.p.v. alleen afstand; glycine niet meer "buiten de gebieden" — **na: H-atoom 1,0 Å van N tegengesteld aan C=O van het vorige residu, E = 0,084·332·(1/rON + 1/rCH − 1/rOH − 1/rCN), brug als E < −0,5 kcal/mol (2 beste acceptoren per donor, Cα–Cα < 9 Å, geen Pro-donor); helix = 4-bochten bij i−1 en i; blad = minstens 2 opeenvolgende bruggen (ladder). 1UBQ: 54 bruggen, helix 23–34, strengen 2–7, 12–16, 41–45, 48–49, 66–71 (12·24·40); 93,9 % gunstig = 62/66 residuen zonder Gly en Pro (5 Gly met eigen ruit-marker "glycine heeft meer vrijheid", 3 Pro als vierkantje, niet geteld)**
- [x] Ramachandran-grafiek naast 3D, in beide richtingen gekoppeld | verwacht: klik punt → residu in 3D; klik residu in 3D → punt — **na: getest (punt 26 → VAL 26 in 3D; klik in 3D op Gln 41 → punt 41 gemarkeerd)**
- [x] DNA-afstandslabels lagen over elkaar | verwacht: leesbaar — **na: afstanden alleen bij het gekozen paar (klik op base, rij of ‹ ›), telling altijd zichtbaar. 1BNA: 12 paren, 32 bruggen (4×2 + 8×3), gemiddeld 2,83 Å (2,61–3,25 Å)**
- [x] Andere structuren | verwacht: geen onzin — **na: RNA (1EHZ), quadruplex (143D) en ingekorte kopieën: knop uitgeschakeld met een korte uitleg; eiwit én DNA in één structuur → keuzeknop Eiwit | DNA; alleen de eerste eiwitketen, niet boven 3 000 residuen**
- [x] Bronnen in de voetregel: PDB-entry (auteurs, jaar, tijdschrift uit de RCSB-metadata), 3Dmol.js, Kabsch & Sander 1983, Lovell et al. 2003, Ramachandran 1963, Watson & Crick 1953, Alberts (NCBI)
- [x] secundair en ramachandran krijgen PDB 1UBQ (1UBQ.json van RCSB toegevoegd aan data/pdb en LOCAL); basenparing krijgt 1BNA; trna (1EHZ) en dnahelix (1BNA) hadden er al een
- [x] Schakelaar Mens ⇄ Bacterie in de bovenbalk (app/orgswitch.js) | verwacht: alleen bij knopen met een echte tegenhanger, gewone go()-overgang — **na: cel↔bcel, chromatine/nucleosoom→bnucleoid (bnucleoid→chromatine), gen↔bgen, rnapol/polymerasen→bpol (bpol→rnapol), transcriptie↔operon, replicatie↔breplicatie, splicing↔bsplicing, translatie↔bmrna, ribosoom↔bribosoom, proteasoom/ubiquitine→bafbraak (bafbraak→proteasoom). Bewust niet: terminatie (translatie) ↔ bterm (transcriptie), mrnaafbraak (mRNA) ↔ bafbraak (eiwit)**
- [x] Nieuwe knoop + scène `vergelijk` "Mens en bacterie vergeleken" (stage bact, 8 stappen, port van tab C) | verwacht: scènecontract (deterministisch, geen eigen timers), geen half-om-half-beeld bij het wisselen — **na: wissel in 3 fasen (eerst verdwijnt wat alleen de mens heeft, dan vervormen celrand en DNA, dan verschijnt wat alleen de bacterie heeft; badge wisselt pas als alleen de gedeelde delen in beeld zijn); stapgrenzen zo gekozen dat geen eindbeeld half ingefade is; vrijgekomen eiwitten liggen niet meer op elkaar; klikbare hotspots (kern, transcriptie, rnaprocessing, export, translatie, bnucleoid, operon, bmrna) en een klikbare vergelijkingstabel in de laatste stap. In de bacterie-verhaallijn na bcel (brugzinnen aangepast). Uitleg + 7 bronnen in shared/details/bact2.js**
- [x] Tests (1900×800, NL en EN) | **na: tools/check.html 119·119·119 PROBLEMS (0); text-check vergelijk 0 klein, 0 drukke stappen; clip-check 0; blank-check 0 meldingen; secundair, ramachandran, dnahelix, basenparing, dnavormen, trna, telomeren, bmrna, ribosoom, rnapol, bpol, vergelijk geopend; 0 console-fouten in een verse tab; startpagina telt 119 knopen**
- [x] (14-11-2026, zie hieronder) Niet nagekeken: met een echte muis draaien/zoomen in het 3D-paneel op een trage pc; de DSSP-uitkomst is vergeleken met de bekende secundaire structuur van ubiquitine, niet met een run van het DSSP-programma zelf

## Fix-ronde 06-11-2026 — fase 4 Diepte (echt in 3D, atoomniveau, mens ⇄ bacterie)
- [x] Atoomniveau-paneel scrolde op 1900×800 (eiwit 996 px inhoud in 468 px, DNA 850 in 483); de Ramachandran-grafiek viel onder de rand | 3D-venster, Atoomniveau aan | verwacht: alles zichtbaar zonder scrollbalk → twee kolommen (uitleg links, grafiek/tabel rechts), "Hoe werkt dit?" inklapbaar. Na: kolommen 442/442 en 457/457 px, geen scroll (zit in commit 04be555).
- [x] Controle alle 16 knopen met 3D-knop + 8 met atoomniveau, NL en EN (.fix-ronde/fase4test.py): 0 consolefouten, geen scrollbalk in paneel/balk/voet/pagina, venster sluit met Esc.
- [x] Schakelaar mens ⇄ bacterie (.fix-ronde/orgtest.py): 10 koppelingen springen naar de juiste tegenhanger (cel→bcel, gen→bgen, transcriptie→operon, translatie→bmrna, replicatie→breplicatie, chromatine→bnucleoid, polymerasen→bpol, ubiquitine→bafbraak, bcel→cel, operon→transcriptie); geen knop waar geen tegenhanger is (vergelijk, bterm).
- [~] Knoptekst "⇄ Mens ⇄ Bacterie" toont het pijltje twee keer: bewust ontwerp (icoon + schakelaar met het huidige organisme vet), geen defect.
- [x] tools/check.html: nodes 119 · scenes 119 · details 119, PROBLEMS (0).

## Fix-ronde 12-11-2026 — DNA-bib (atlas), lijst zelf opgesteld na nakijken op pc (1280 en 1600 px, NL en EN)
- [x] "DNA en RNA tonen" staat in het Tonen-menu ook bij moleculen zonder eiwit, maar doet daar niets | pagina: /atlas/index.html?id=g4 → Tonen | verwacht: de schakelaar verschijnt enkel als er eiwit in beeld is (dan heeft hij effect) — **na: verborgen bij g4 en bdna (geen eiwit), zichtbaar bij nucleosome en zalpha (a5b821a)**
- [x] Opgezocht eiwit: "Wat zit erin?" toont de Engelse databanknaam met een losse spatie, "Protein (p53 tumor suppressor )", en zegt in het Nederlands niet dat het Engels is | pagina: /atlas/index.html?pdb=1TUP | verwacht: "p53 tumor suppressor" (zonder het overbodige "Protein (…)" en zonder losse spaties), met de vermelding dat de namen Engels zijn zoals in de databank — **na: 1TUP "p53 tumor suppressor", 4HHB "Hemoglobin subunit alpha/beta", NL met "(namen in het Engels, zoals in de databank)" (1849529)**
- [x] Vergelijken: de naam bovenaan elk vak wordt afgekapt ("Gewone DNA-…", "Kortere, dikker…") | pagina: /atlas/index.html?id=bdna&cmp=adna,zdna | verwacht: de volledige naam is leesbaar (mag over twee regels) — **na: 3/3 namen volledig op 1280, 1600 en 1920 px (was afgekapt); naam op een eigen regel, knoppen eronder (5968848)**
- [x] Per onderdeel (tRNA): de legende toont naast de vijf onderdelen ook "RNA", wat onduidelijk is (het gaat om de drie verbindingsletters ertussen) | pagina: /atlas/index.html?id=trna | verwacht: een duidelijke naam, bv. "rest van het RNA" — **na: "rest van het RNA" / "rest of the RNA"; bij Per soort blijft "RNA" (413540f)**
- [x] Uitleg bij Cartoon zegt "de streng als lint, de letters (basen) als staafjes", ook als er eiwit in beeld is (eiwit heeft geen staafjes) | pagina: /atlas/index.html?pdb=1TUP | verwacht: de uitleg vermeldt ook hoe eiwit getekend wordt (lint met spiralen en pijlen) — **na: 1TUP/nucleosoom: "…; eiwit als lint met spiralen (helix) en pijlen (gestrekt stuk)", 4HHB (enkel eiwit) enkel die zin, bdna ongewijzigd (07e8ac8)**

## DNA-bib ronde 2 — 13-11-2026 (11 punten van de gebruiker)
- [x] 1. Gekleurde bolletjes in de lijst hadden geen duidelijke functie → weggehaald (de soort staat in de ondertitel en in de filter "Soort").
- [x] 2. Basen in Cartoon: dikke 3Dmol-staaf plus losse atoomstokjes erover → enkel het lint op de ruggengraat; basen + suiker + fosfaatbrug als echte ringen die aan het lint hangen. Waterstofbruggen lopen nu tussen echte atomen van de basen.
- [x] 3. Per streng: tinten van blauw voor twee DNA-strengen → elke streng/keten een sterk andere kleur (blauw, oranje, groenblauw, roze, geel, paars, …).
- [x] 4. "Ruggengraat" (lijn + bollen) → nieuwe weergave "Ladder": elke streng een gladde buis door de fosfaten, elke letter één sport (Per letter kleurt de sporten A/T/G/C); Z-DNA toont zijn zigzag. "Per atoom" verborgen in de ladder (er zijn geen atomen).
- [x] 5. Klikinfo stond klein onderaan → klein tabje naast de aangeklikte plek (letter + naam, streng, onderdeel, atoom in gewone taal), witte markering op het atoom; sluit met ×, Esc of een klik ernaast.
- [x] 6. Draaien trager: snelheid 0,6 → 0,3.
- [x] 7. Cartoon + Per atoom: oranje/rode vlekken op het lint → lint neutraal grijsblauw, enkel de atomen van de basen en suikers in atoomkleuren.
- [x] 8. "Wat zie je in de figuur?" verandert nu mee: blok "In deze weergave" (vorm + kleur, met tip) volgt Weergave en Kleur; de 29 teksten per molecule zijn herschreven zonder kleuren en vormen van één weergave ("blauwe buizen" e.d. weg); ook de tekst bij zelf opgezochte structuren.
- [x] 9. Atlas of zelf opgezocht: aparte koppen in de lijst ("📌 Zelf opgezocht — niet uit de atlas" / "📚 Uit de atlas — met uitleg"), zelf opgezochte items met gele stippelrand, badge vooraan in de kop ("uit de atlas" of "zelf opgezocht · niet uit de atlas") en een melding bovenaan de uitleg.
- [x] 10. Zoeken: twee tabbladen "📚 Atlas (37)" (standaard, met uitleg wat je doorzoekt) en "🌐 PDB-databank" (eerst "Hele PDB").
- [x] 11. Legende: per figuur vlak boven het 3D-beeld, als duidelijke kleurchips (bij vergelijken elk molecule zijn eigen strengkleuren).
- Controle: 37/37 items laden zonder fouten; 27 schermopnames (gsm, 1280, 1600 px) zonder consolefouten of horizontaal scrollen; klikinfo getest (verschijnt, sluit met klik ernaast).

## DNA-bib ronde 3 — 13-11-2026
- [x] Klik op een aminozuur: naast naam en plaats nu ook wat een aminozuur is, één zin over wat dít aminozuur doet (bv. proline: "stijve ring: maakt een knik in de keten") en een kleine tekening uit de echte atoomposities; ook bij letters van DNA/RNA. Knop "Toon enkel keten X".
- [x] Klein molecule met een lange chemische naam: titel "Klein molecule" + uitleg + tekening + formule (bv. C18N10O3 · 31 atomen); de chemische naam staat ingeklapt.
- [x] Weergave "Ladder" weg als aparte knop. Bij Cartoon met DNA/RNA: keuze "Basen: Ringen | Sporten" (sporten = de vroegere ladder, eiwit blijft een gewoon lint). Grote structuren (ribosoom) altijd sporten. Oude links (?style=trace) openen Cartoon met sporten.
- [x] Grote moleculen: elke kleur in de legende is aanklikbaar → enkel dat deel in kleur, de rest donkergrijs ("alles tonen" zet terug); per streng krijgt nu ook een complex met 21 ketens 21 verschillende kleuren.
- Controle: 37/37 items laden zonder fouten; 27 schermopnames zonder consolefouten of horizontaal scrollen; klik-tabje getest bij lysine (zalpha), netropsine en een nagebootste lange naam; uitlichten getest bij RNase P, ribosoom en nucleosoom.

## DNA-bib ronde 4 — 13-11-2026
- [x] Aminozuur in het klik-tabje: structuurformule zoals in een schoolboek (H₂N–C–COOH grijs, zijketen gekleurd volgens soort: waterafstotend, met ring, polair, negatief, positief, met zwavel, bijzonder), voor alle 20 (atlas/aa2d.js; nagekeken in .fix-ronde/aa-test.html).
- [x] Klein molecule en DNA/RNA-letter: 2D-structuurformule van de PDB zelf (cdn.rcsb.org), strak bijgesneden, dikkere lijnen, kleuren voor de donkere achtergrond; lukt het laden niet, dan geen tekening.
- [x] Legende inklapbaar: knop "Kleuren ▾/▸" (keuze onthouden); bij veel kleuren eerst 8 met "+N meer ▾". Ribosoom: 101 px kort, 214 px alles, 33 px dicht.
- Controle: 37/37 items zonder fouten; 27 schermopnames zonder consolefouten of horizontaal scrollen; tabje getest bij serine, netropsine en cytosine.
- [x] Letters van DNA/RNA in het klik-tabje: de base zoals in een schoolboek (purine A/G met twee ringen, pyrimidine C/T/U met één ring, NH₂/=O/NH op de klassieke plaatsen; atlas/base2d.js, nagekeken in .fix-ronde/base-test.html). Klik op de ruggengraat: de suiker in Haworth-vorm (ribose met OH, deoxyribose met H op C2; O–P naar de buren).

## Laadprobleem 13-11-2026 — app blijft hangen op het laadscherm
- Oorzaak (gemeten in de Chrome van de gebruiker): de verhaal-app vraagt bij het starten ~200 losse modules tegelijk op; telkens blijven er een paar (elke keer andere: lussen.js, bafbraak.js, supercoiling.js…) eeuwig "pending", en de app wacht op allemaal. Dezelfde bestanden laden los in 55–150 ms; server en code in orde (verse browser: 10/10 keer geladen, via HTTP/3 en HTTP/2).
- [x] Online (Firebase) laadt nu één gebundeld bestand per pagina (tools/bundle.mjs met esbuild, automatisch bij elke deploy via predeploy, daarna weer verwijderd): verhaal-app 1 script-verzoek i.p.v. ~200, DNA-bib 1 i.p.v. ~30. Lokaal en op GitHub Pages blijven de losse bestanden. Getest met .fix-ronde/bundletest.py (verhaal-app, 3D-paneel, DNA-bib: 0 fouten) en lokaal (bootfail.py, engine-test).
- Gezien: op de pc staat een VirtualBox-netwerkadapter met voorrang op de wifi; die staat bekend om ERR_NETWORK_CHANGED in Chrome en kan het hangen erger maken.
- [x] Uitlichten en klikken beter vindbaar: hint op de figuur ("👆 Klik op de figuur: wat is dit stukje?", pulseert 3×, verdwijnt na de eerste klik en blijft weg), handje als je boven een atoom hangt, in het klik-tabje een duidelijke knop "◎ Toon enkel deze streng/eiwitketen" meteen onder de naam (en "✕ Toon weer alles"), legende-tip in accentkleur. Een uitgelichte keten krijgt altijd haar eigen strengkleur (anders bleven grijze histonen grijs tussen het grijs).
- [x] Tips rustiger (vonden te prominent): knop in het klik-tabje omlijnd i.p.v. gevuld, legende-tip en figuur-hint in zachte kleur zonder 👆, hint pulseert 1× (bij vergelijken zonder "slepen/scrollen"-deel).
- [x] Lijst links en uitleg rechts inklapbaar (« / »), ingeklapt een smalle strook "ATLAS" / "UITLEG" om terug te openen; keuze onthouden. Vergelijken op 1600 px: figuurvak 283 → 487 px met beide dicht. Op kleinere schermen (uitleg onder de figuur) klapt de uitleg in tot een smalle balk.
- [x] Naam: "DNA- en RNA-atlas" / "DNA-bib" dekte de lading niet (ook eiwitten, complexen, kleine moleculen, eigen PDB-zoekopdrachten) → overal "3D-bibliotheek" ("Echte 3D-vormen van DNA, RNA, eiwitten en hun partners, zoals onderzoekers ze gemeten hebben"): kop, tabblad, badges, startpagina, knop in de verhaal-app, 3D-paneel en 20 scènes (korte knoppen "… in 3D"; knoppen naar het mRNA-schema heten "mRNA-schema", want dat is geen 3D-model).
- [x] Gezien bij het hernoemen: "rRNA in de atlas" (ribosoom, ribogenese) wees naar een onbestaand item (id=rrna) en opende B-DNA → wijst nu naar het ribosoom.
- Controle: check.html 119·119·119, 0 problemen; text-check dezelfde 4 drukke stappen als ervoor; blank-check dezelfde 7 donkere overgangen als ervoor (codon was eenmalige ruis, 2× nagemeten); engine-test ok.
- [x] Laatste kleine aanpassingen: grijze vergelijkingstekst in de tabel als nette blokjes (geen pil over twee regels); geen aantal meer naast "Bibliotheek"; inklapknoppen als paneel-icoon in een eigen hoek (botsten niet meer met de titel); klik-hint "ⓘ Klik op een stukje van de figuur voor uitleg" blijft altijd staan (na de eerste klik kleiner en rustiger); zoekveld "Zoek in de bibliotheek".
- [x] Klik-hint stond in het figuurvak (neemt op kleine schermen plaats van de figuur) → eigen regel net onder de figuur, boven "Volgorde / meetmethode"; enkel bij 3D-modellen (niet bij schema's).

## Zoeken op elke naamversie — 13-11-2026
- [x] "crosslink" = "alkylering": een begrip met meerdere namen moet via elke naam te vinden zijn → shared/synonyms.js (51 groepen: NL/EN/afkortingen/vaktermen, bv. crosslink–kruisverbinding–alkylering–adduct, intercalatie–interkalatie, mRNA–boodschapper-RNA–messenger, G4–quadruplex, linkshandig–Z-DNA, eiwit–proteïne) gebruikt door de app-zoekbalk én de 3D-bibliotheek (enkel exacte of begin-treffers van een andere naam). Getest: crosslink/alkylering/kruisverbinding → cisplatine (bib) en herstel/BER/NER (app).

## Schema-items krijgen 3D — 13-11-2026
- Waarom schema's: van mRNA, pre-mRNA, mtDNA, plasmide, cDNA, lncRNA en T-DNA bestaat geen gemeten 3D-structuur van het geheel (duizenden letters lang, slap, met eiwitten bedekt). Wel van karakteristieke stukken.
- [x] Elk van de 7 heeft nu een echt gemeten 3D-stuk als hoofdfiguur (titels, organismen en ketens nagekeken via de RCSB-API; bronnen = de primaire publicatie uit de PDB-metadata, 4 DOI's die eerst uit het hoofd geschreven waren zijn zo gecorrigeerd): mRNA 1CVJ (PABP + poly(A)), pre-mRNA 1K1G (SF1 + vertakkingsplaats, NMR), mtDNA 3TQ6 (TFAM buigt de LSP), plasmide 1REP (RepE op iteron-DNA van mini-F), cDNA 1HYS (HIV-RT op RNA:DNA, zonder Fab), lncRNA 4PLX (MALAT1-triplex), T-DNA 3BTP (VirE2 + VirE1; T-DNA zelf nooit in 3D gemeten). Lokale kopieën in data/pdb.
- [x] Het schema van het geheel blijft: knop "📄 Schema" in de kop van de figuur (en in "Wat zie je in de figuur?", met de beschrijving van het schema) legt het over de 3D-figuur; "🧬 Terug naar 3D".
- [x] Gezien en opgelost: één losse nucleotide in een eiwitketen (1CVJ) maakte de hele keten "RNA" → ketensoort nu volgens de meerderheid (atlas/analyse.js); nucleosoom, Zα en de andere items ongewijzigd.
- Controle: 37/37 items zonder fouten, 27 schermopnames zonder fouten, bundels getest, check.html 0 problemen.

## Broncontrole 13-11-2026 — "is niets zelf verzonnen?"
- [x] Alle 66 DOI's in de app (verhaal-app, gedeelde uitleg, 3D-bibliotheek) nagekeken via Crossref (.fix-ronde/doicheck.py): alle bestaan en horen bij de vermelde publicatie. Enkel verschillen in jaar online/druk (Passmore & Coller 2021/2022, Statello 2020/2021) en auteursvolgorde bij Crossref (Su et al. 1999, 10.1038/6722) — geen fouten.
- [x] Alle 37 PDB-structuren: titel en meetmethode passen bij het item (lokale RCSB-metadata).
- [x] Nieuwe uitspraken van vandaag: "PABP om de ~27 A's" → bron toegevoegd (Baer & Kornberg 1983, samenvatting: "27-residue repeating structure"); klik-info aminozuren/basen/suikers → bronnen Alberts et al. 2002 (NCBI Bookshelf NBK26830, NBK26883) en de PDB Chemical Component Dictionary, bij elk 3D-item onder "Voor wie meer wil".
- [x] Preciezer geformuleerd: "letter nr. 21" (PDB-nummer, niet noodzakelijk de 21e letter); methionine "bij het maken begint elk eiwit ermee (vaak later weggeknipt)"; T-DNA "in de PDB bestaat geen 3D-structuur van het T-DNA zelf" (zelf nagezocht) i.p.v. "nooit gemeten".
- [x] Structuurformules: 20 aminozuren en 5 basen + ribose/deoxyribose nagekeken tegen de standaardformules (o.a. NH₂/=O/NH-posities, methyl van T, ringen van His/Trp/Pro).

## "Wat is welk deel?" en aanduiden waar het om draait — 14-11-2026
- [x] Bovenaan de tabel: "Wat is welk deel?" — per keten een kleurchip (de kleur in de figuur), korte naam en functie in gewone taal, voor de 27 items met meerdere delen of een eiwit (atlas/roles.js; gebaseerd op de molecuulnamen per keten in de PDB, opgehaald met .fix-ronde/chains.py, en op de eigen itemtekst). Kleine moleculen krijgen automatisch een rij. Dezelfde namen in de legende (bv. "schaar (ribozym) A") en in het klik-tabje ("onderdeel: schaar").
- [x] Bij twijfel geen gok: bij het groep-I-intron noemen de onderzoekers "beide exonen" zonder te zeggen welk kort stuk welk is → "twee korte RNA-stukken"; het tRNA bij RNase P is volgens de publicatie een rijp (al geknipt) tRNA.
- [x] Waar het om draait: mismatch en wobble nu ook met de rest grijs (zoals bulge en stam-lus) en een label per bijzonder paar in de figuur (G·A, A·C, G·U, G·G, "geen partner"); alle items met onderdelen krijgen labels (tRNA-armen, stam/lus/anticodon, bulge).
- [x] Nieuwe onderdelen die rechtstreeks uit de structuur volgen: triplex (de derde streng C), G-quadruplexen (de 12 G's van de 3 kwartetten), cisplatine (G6 en G7, waarvan de N7 binnen 2,6 Å van het platina ligt: de GG-crosslink).
- Controle: 37/37 items zonder fouten, 27 schermopnames zonder fouten.
- [x] Vinkje "Labels in de figuur" in het menu Tonen: zet de labels bij de gemarkeerde stukken aan of uit (standaard aan, keuze onthouden, ook ?lbl=0 in een link); verschijnt enkel bij moleculen met zulke labels. Getest bij TAR: 2 labels → 0 → na herladen nog uit → weer 2.

## Over de app, inhoudskaart en open punten — 14-11-2026
- [x] Fase 5 "Leren" (cursuskoppeling) geschrapt; de cursus was enkel het startpunt van de app. Doelpubliek: secundair onderwijs en beginnende bachelors.
- [x] Alle verwijzingen naar "de cursus", "examenstof" en "de les" uit de app gehaald (scènes aminozuren, peptide, rnaprocessing, rnastructuur, translatie; uitleg genome2, prot, prot2; graph.js/graph.en.js inclusief het veld `course`; 3D-bibliotheek cisplatine). Twee uitspraken die enkel op de cursus steunden zijn geschrapt i.p.v. herschreven ("peptide tot ± 50 residuen", "disulfide = enige veelvoorkomende covalente zijketenbinding").
- [x] Nieuwe inhoudskaart (shared/contentmap.js), dezelfde in de app ("Waar ben ik?", toets M) en op de Over-pagina: drie weergaven (Verhalen als lijnen met haltes · Onderwerpen per thema · Van groot naar klein), zoeken met de zoekmotor van de app, kaartje met korte uitleg in gewone taal + "Open de animatie", in welk verhaal/halte, inzoomen/daarna/verwant. Getest: zoeken "ribosoom" → Ribosoom bovenaan, Open → scène ribosoom; 0 consolefouten.
- [x] Over-pagina volledig herschreven (docs/over.html + over.js + over-data.js; docs/blueprint.html stuurt door): tweetalig, tabbladen Wat is Dogma? · Zo navigeer je · Inhoudskaart · Wetenschappelijke borging (werkwijze, rangorde van bronnen, 15 geschrapte/afgewezen gevallen, van bron tot zin, alle controlerondes met voorbeelden en verslag, werkregels, alle PDB-codes, bekende grenzen) · Alle bronnen (automatisch uit de app opgebouwd, zoekbaar, per soort, met "gebruikt bij") · Kleuren & beeld. Roadmap en "open vragen" weg; "Techniek" vervangen door een uitleg in gewone taal (incl. eerlijke vermelding van AI-hulp). Online gebundeld (tools/bundle.mjs).
- [x] 3D met een echte muis (Playwright, 1600×900): secundair (1UBQ), dnahelix (1BNA), bmrna — slepen draait en scrollen zoomt het beeld in alle drie, 0 fouten.
- [x] DSSP-uitkomst vergeleken met de HELIX/SHEET-records die de auteurs van 1UBQ in de PDB zetten: helix 23–34 identiek; strengen app 2–7, 12–16, 41–45, 48–49, 66–71 tegenover PDB 1–7, 10–17, 40–45, 48–50, 64–72 (zelfde plaats, aan de uiteinden 1–2 residuen korter); de 3₁₀-helix 56–59 wordt niet apart getoond. Vermeld op de Over-pagina onder "Bekende grenzen".

## Bacterie: antibiotica-zijpad + 70S met EF-Tu in 3D — 14-11-2026
- [x] Nieuw: `beftu` (3D, PDB 5AFI, E. coli 70S + EF-Tu + kirromycine) in het bacterieverhaal na `bribosoom`; zijpad `antibiotica` (bcel → antibiotica → rifampicine (3D, PDB 5UAC) → ribosoomremmers → beftu → gyraseremmers → resistentie), zijpadkaart op de startpagina. 125 knopen.
- [x] Verificatieronde 12 (bouwer) + onafhankelijke controle (aparte controleur, ≈ 140 beweringen, 13 correcties; o.a. foliumzuurklasse zonder bron vervangen door daptomycine, "binden niet aan ons ribosoom" verzacht, tweede tRNA in 5AFI gemeten in de E-plaats). docs/verificatie-ronde-12-antibiotica.md, geen ⚠️.
- [x] Dubbel label in `antibiotica` ("Hoe bacteriën resistent worden" over "Hoe bacteriën zich verweren →") → hotspot zonder eigen label.
- [x] Tests: check.html 125·125·125 PROBLEMS (0); text/clip/blank 0 voor de nieuwe scènes (de meldingen in `translatie` — mRNA-letters aan de rand, donkerdere overgang in stap 4 en 7 — bestonden al en zijn bewust); bundeltest OK voor verhaal-app, antibiotica, 3D-bibliotheek en de Over-pagina (bronnen + inhoudskaart).

## Onafhankelijke diepe controle van de hele app (ronde 13) — 14-11-2026
- [x] 12 afzonderlijke controleurs (niet de schrijvers), elk een afgebakend pakket: A binnenkomst & virussen · B signalen & epigenetica · C genoom & DNA · D replicatie & herstel · E transcriptie & RNA-lot (+ vergelijk) · F RNA-verwerking · G translatie · H eiwitstructuur · I eiwitbewerking · J eiwitlot · K 3D-bibliotheek · L verhalen, woordenlijst, startpagina, Over-pagina. Bronnen echt gelezen (PubMed, PMC, Europe PMC), Crossref, RCSB, eigen metingen in de structuurbestanden; eerdere verslagen pas na de eigen controle gelezen. Verslagen: docs/verificatie-ronde-13-*.md.
- [x] Correcties verwerkt in NL en EN (o.a. tien histonstaarten i.p.v. acht, TDG knipt 5caC en niet 5hmC, IP6 enkel bij gist, sequon in de glyco-figuur stond achterstevoren, 1LNT-paren herteld, verkeerd tijdschrift bij Gilles 2020, Perutz 1960, p53-percentages, membraan ≈ 4 nm). Handboekfeiten zonder gelezen bron (NCBI Bookshelf gaf een captcha) kregen een gelezen artikel of werden herschreven/geschrapt; ongelezen bronnen (Chapeville 1962, Crick 1966) uit `sources` gehaald.
- [x] Gedeelde bestanden centraal bijgewerkt (graph.js/graph.en.js: faag Int+Xis, assemblage, steroid klassiek model, korrels, poly(A) ~250 A, β −120/+130, mito MitoCarta, Pompe, bpol; steptags neighbourhoods; PNAS 2024).
- [x] Pakket A-herkansing (A1) gestopt omdat A toch volledig klaar was; de herstart van A2 werd door de toestemmingscontrole geweigerd en was niet meer nodig.
- [x] Over-pagina: geen aantallen rondes/correcties meer; regel "Onafhankelijke controle" geldt nu voor de hele app; ronde 13 met alle 12 verslagen; afgewezen gevallen aangevuld.
- [x] Nieuw clip-probleem door een correctie (label "sequon" in glyco stap 3 buiten beeld) → label verschoven; clip-check glyco 0. Vergeleken met de versie vóór de controle: geen andere nieuwe meldingen.
- [x] Bronlinks (719) nagekeken via E-utilities, Crossref, RCSB en UniProt: geen dode links. Vijf uitgeverslinks achter een botcontrole vervangen door PubMed-links (24354960, 7929587, 8614640, 23275456, 14693367). NIH HIVinfo blijft (werkt in een gewone browser, blokkeert enkel automatische controles).
- [x] check.html 125·125·125 PROBLEMS (0); bundeltest OK.

## Detailronde (proef) — 15-11-2026: representatievere figuren
- [x] Gedeelde tekenset `app/bio.js`: membraan als lipidedubbellaag langs elk pad (4 SVG-paden, licht), blaasjes, Golgi-cisternen, bobbelige eiwitten, TM-helix, 80S-ribosoom (40S boven, mRNA langs de 40S, tRNA's van codon tot PTC, tunnel door de 60S), ribosoom op het ER op Sec61, M6P-receptor als dimeer (type I), V-ATPase, hydrolase met N-glycaan. Testblad: tools/bio-test.html.
- [x] Fouten in de figuren die de gebruiker vond: ribosoom in glyco (keten door de kleine eenheid) en het algemene ribosoommodel (tunnel los in de 60S) → één correct model in bio.js.
- [x] Proefscènes hertekend: glyco, lysosoom; nieuwe scène `dubbellaag` (celmembraan, 8 stappen, bronnen Casares 2019, Mitra 2004, Singer & Nicolson 1972, Möckl 2020), bereikbaar vanuit de cel.
- [x] Onafhankelijke beeldcontrole 1: 39 punten (4 fout, 6 misleidend) → fix-ronde, per scène gecommit (8f69f96, d0cf65b, 290395b, 0ddaeb6).
- [x] Onafhankelijke beeldcontrole 2: 38/39 opgelost (punt 40 bleek wel gedekt door Casares 2019), 19 nieuwe punten (2 misleidend: één eiwit kreeg zowel Golgi- als ERAD-pijl; blaasjes gleden door membranen) → opgelost (fb3a4fc, 8a1b968, 0ca3f1e). Blaasjes ontstaan nu als knop uit het membraan.
- [x] Controles: check.html 126·126·126 PROBLEMS (0); text/clip/blank-check 0 voor glyco, lysosoom, dubbellaag.

## Detailronde hele app — 15/18-11-2026
- [x] Tekenset `app/bio.js` uitgebreid: kernenvelop (twee dubbellagen die bij elke porie in elkaar overgaan) + kernporiecomplex, mitochondrion met cristae, bacteriewand (gramnegatief: binnenmembraan, periplasma met peptidoglycaan, buitenmembraan met LPS; grampositief), 70S-ribosoom, klein ribosoom voor overzichten, autofagosoom (dubbel membraan). Testblad: tools/bio-test2.html.
- [x] Alle 7 thema's hertekend (vertaling, bacterie, cel en virussen, eiwitlot en organellen, signalen, genoom en RNA, replicatie en transcriptie): membranen als dubbellagen, ribosomen volgens één correct model, organellen met de juiste membranen, eiwitten als eiwitvorm, receptoren met juiste topologie.
- [x] Per thema: onafhankelijke beeldcontrole van elke stap (eindbeeld + tussenmoment) → fix-ronde → tweede onafhankelijke controle → fix-ronde; bij cel en virussen een extra slotcontrole. Alle FOUT- en MISLEIDEND-punten opgelost; toegevoegde feiten met zelf gelezen bronnen (o.a. Oswald 2016, Beck & Nassal 2007, Koike-Takeshita 2008, Krupinski 1989, Meijsing 2009, Heider 2009, Joo 2023, Srinivas 2020, Hubstenberger 2017, Maiti & Drohat 2011).
- [x] Open leesbaarheidspunten genoom/RNA (histonmod, supercoiling, remodeler, lussen, enhancer, imprinting, nmd, rnai, editing, rnastructuur, lncrna, riboswitch, rnaprocessing st10, nucleotide P=O) opgelost — 18-11-2026. Donkere overgangen bij nucleolus st3, translatie st5/8, transcriptie st6, chromatine st2, histonmod st1 bestonden al.
- [~] Kruimelpad "zijsprong vanuit hoofdstuk 1" bij rechtstreeks openen van gpcr/steroid: bewust gedrag van lineFor (scène buiten een hoofdlijn blijft in de huidige lijn).

## Consistentieronde per figuurtype — 18/19-11-2026
- [x] Dwarscontrole over de hele app per figuurtype (ribosomen, strengrichting, membranen, eiwitten, chemie en 3D, kleuren/legendes/namen), telkens elk voorkomen naast elkaar bekeken.
- [x] Eén afspraak voor ribosomen: vrij ribosoom met de grote eenheid boven en de kleine onder het mRNA (ook mitoribosomen en operon); ER-gebonden ribosoom met de grote eenheid op Sec61. Optie `grootBoven` in `ribosoom80S` (bio.js).
- [x] Dunne membranen (kernenvelop) tonen twee kopjesrijen per membraan; V-ATPase-V1 in het cytosol; blaasje snoert pas af onder het membraan; suikerboom op het ER met glucoses op de α1-3-arm (SNFG); eiwitten raken hun substraat (Mediator, TFIIE/F/H, eRF1, ADAR2, NER, E3).
- [x] Eén kleur per molecuul/structuur (DNA/RNA, viraal DNA, nieuw DNA, kleine ribosoomeenheid, lysosoom, endosoom, kernporie, ER-lumen, fosfaat, ATP/GTP, α-helix); 5′/3′/2′ met priemteken in alle teksten; namen gelijkgetrokken (5′-cap, RNA-matrijs, nucleoporinen).
- [x] Onafhankelijke tweede controle → kleine fix-ronde (labels viruskopie, lnp, integratie, rt; mmr-kleur). Controles: check.html PROBLEMS (0), text 0 te klein, clip- en blank-meldingen gelijk aan vóór de ronde, bundeltest OK.
- [x] Pol II overal dezelfde vorm (`polymerase()`/`polII()` in bio.js, CTD onderaan achteraan, RNA verlaat het enzym aan de kant waar het al geweest is); ER-hals in de scène kern (buitenmembraan loopt door in het ER, gedeeld lumen); vaste kleuren CH₃ (ivoor) en acetyl (geelgroen), in histonmod met rand ▲ aan / ▼ stil — 19-11-2026, met tweede controle en fix-ronde.
- [x] Meldingen "overgang wordt donker" (chromatine st3, histonmod st2, nucleolus st3, translatie st5/st8, aars st5, codon st6): met beelden nagekeken, in de app geen donker moment (camera-tween + vervagende kopie van het vorige beeld). blank-check meet nu ook op het eerste moment zonder die kopie (t ≈ 1250 ms, getweende camera) en heeft een zelftest (`?selftest=1`). Resultaat: 0 meldingen — 19-11-2026.

## Slotcontrole — 19/20-11-2026
- [x] Engelse versie volledig op beeld nagekeken (alle scènes, elk eindbeeld): Nederlands in Engelse figuur, decimale komma's, riboswitch-kleur (adenine is groen), dubbelzinnige zinnen, vaktermen (overal "disulfide bond", "positively charged helix"), afgesneden en overlappende labels opgelost.
- [x] 3D-stappen, "Bekijk echt in 3D", 3D-bibliotheek en tussenmomenten nagekeken: tRNA's en factoren schuiven niet meer door de 60S; lariat komt vrij op het moment van exonligatie; LNP-blaasje knopt af met een hals; real3d volgt de kleurafspraken met legende (ook bij ingekorte modellen RNA/DNA gekleurd); Z-DNA-breedte = buitendiameter; M6P volgens SNFG; CTD Ser5-P/Ser2-P juist; bacteriële RNAP in bterm/bcel met dezelfde vormtaal.
- [x] Voetbalk: actieve stapnaam altijd volledig, geen woorden gesplitst, "Echte grootte"-waarde blijft zichtbaar (ook 1280 px met zijpaneel).
- [x] Tweede onafhankelijke controle → fix-ronde. Checks NL en EN: text 0 te klein, blank 0, clip geen nieuwe, check.html PROBLEMS (0), bundeltest OK.
- [x] rnaprocessing stap 6, tussenmoment: U2 lag onder de RNA-lijn waar exon 1 (en zijn label) passeerde. U2 blijft nu aan het vertakkings-A en gaat eerst opzij en dan omhoog uit de baan (schuift niet over het A); beeldcontrole NL op 4 momenten + EN op 2 momenten; text/clip/blank 0, check.html PROBLEMS (0), bundeltest OK.

## Afspeelopties, uitlegvenster en vlot 3D — 20-11-2026
- [x] ⚙-menu: vanzelf verder (heel verhaal / tot einde hoofdstuk / stap herhalen), leestijd, snelheid, plaats van de uitleg, labels aan/uit; alles blijft bewaard tot het aangepast wordt. Getest in de browser (ook na herladen, EN).
- [x] Uitleg als zwevend, versleepbaar venster op het rustigste stuk van de figuur (kan ook onder de figuur of verborgen); "Voor wie meer wil" heet nu "Verdieping".
- [x] 3D vlot: PDB één keer geladen en bewaard, stapweergaven vooraf opgebouwd (stapwissel rnapol 233–300 → 17–50 ms), volgende scènes vooraf geladen; 80S-ribosoom in WebGL (≈ 55 → 17 ms per beeld), stap "Vooral RNA" toont de eiwitten die op hun plaats vervagen.
- [x] Ribosomen (70S, EF-Tu) in handboekstijl: gesloten vormen, 30S licht / 50S donker, rustige doorschijnende context; alle 3D-stappen op 4 hoeken nagekeken en bijgestuurd (wiegen, ruimte rond close-ups, p53-zink zichtbaar).
- [x] 3D-labels: blijven in beeld, overlappen niet, klikbaar waar een onderwerp bestaat; de knop Labels verbergt ze ook. Beeldcontrole + tweede controle; checks NL/EN 0 nieuwe problemen, bundeltest OK.

## tRNA overal gelijk en uitlegvenster ontwijkt tekst — 23-11-2026
- [x] tRNA overal hetzelfde: 2D = vereenvoudigd klaverblad (bio.js trna2d; aminozuur op het CCA-uiteinde, anticodon onderaan op het codon, gespiegeld zodat het anticodon 3′→5′ antiparallel op het mRNA 5′→3′ ligt), 3D = gele bollen; kleur per plaats E/P/A gelijk in 2D en 3D. Codon–anticodonparen nagekeken. Translatie "koppelen": keten hangt altijd aan een CCA-uiteinde (vroeger los ertussen). Beeldcontrole + tweede controle; check/text/clip/blank geen nieuwe meldingen.
- [x] Zwevend uitlegvenster: kiest uit 8 plaatsen en meet exact welke figuurtekst het zou bedekken; wijkt tussendoor uit als er later in de stap tekst verschijnt. Meting over alle scènes (NL): bedekte tekst in 55 stappen → 25, de rest vooral tekst die pas tijdens de stap verschijnt (venster wijkt dan binnen 2,5 s uit). Bundeltest OK.

## Fix-ronde 28-11-2026 — audit hertekende figuren (.audit/RAPPORT.md)
- [x] H1 Kinase valt bovenaan buiten beeld (label «eiwitkinase» en N-lob afgesneden) | pagina: ?scene=ptm stap 3 (p .5/.95) en stap 4 (p .05) | verwacht: hele kinase en label binnen beeld (y ≥ 70) — **na: camera stap 2 en 4 iets ruimer, label links van het kinase; kinase en label volledig in beeld in stap 2–4 (NL/EN, p .05/.5/.95) — c20f823**
- [x] H2 Label «Ile-AMP (geactiveerd)» ligt op de gele Rossmann-strengen en is onleesbaar; overbodig tweede «(Ile-AMP)» | pagina: ?scene=aars stap 2 | verwacht: label leesbaar naast het actieve centrum, geen dubbel label — **na: label rechts naast de strengen, leesbaar NL/EN; hoger niveau toont «geactiveerd aminozuur (Ile-AMP)» zonder dubbel — dcc58a2**
- [x] M1 Gele β-strengen staan nergens uitgelegd; in aars dezelfde kleur als tRNA, in ubiquitine bijna gelijk aan ubiquitine | pagina: ptm, ubiquitine, misvouwing, glyco, chaperones, aars | verwacht: geel blijft (conventie), 'Wat zie je?' legt strengen uit; in aars een tint die niet op tRNA lijkt — **na: 'Wat zie je?' heeft in ptm, ubiquitine, misvouwing, glyco en chaperones de items «gele pijlen in een eiwit» en «bolletjes binnenin» (gedeeld via VOUWDELEN in bio.js); aaRS-strengen lichtpaars — f80e361**
- [x] M2 Nieuwe labels niet uitgelegd in 'Wat zie je?' (α1–α3, αC, UFD, 2 Zn²⁺, binnen/buiten, staart/midden/kop) | pagina: idp, ptm, ubiquitine, chromosoom, enhancer | verwacht: elk label klikbaar met één eenvoudige zin, NL en EN — **na: klik op α1–α3, αC, UFD, RING · 2 Zn²⁺, binnen/buiten, staart/midden/kop opent het juiste item met uitleg (eenvoudig én hoger niveau); getest met klik in de figuur — f80e361, bacc746**
- [x] M3 RNA-lijn loopt door «Mediator», «midden» en «kop» en lijkt uit Mediator te komen | pagina: ?scene=enhancer stap 5 | verwacht: RNA vertrekt uit Pol II weg van Mediator; modulelabels vrij — **na: RNA vertrekt rechts uit Pol II, geen enkel Mediator-label meer doorkruist — bacc746**
- [x] M4 «lus» ligt op het cohesinescharnier; CTCF overlapt de coiled-coil-armen | pagina: ?scene=lussen stap 2 en 4 | verwacht: «lus» naast de lus; CTCF sluit aan bij de koppen — **na: «lus» staat boven het scharnier; CTCF stopt tegen de koppen, niet over de armen — 6fcbc79**
- [x] M5 «hTR (451 nt)» valt links buiten beeld | pagina: ?scene=telomeren stap 6 (p .05) | verwacht: label volledig binnen beeld — **na: label binnen TERT onder de gestippelde hTR, volledig in beeld in stap 4–6 — ea662f4**
- [x] L1 19S-deeltje nog half zichtbaar aan de rechterrand bij begin stap | pagina: ?scene=ubiquitine stap 2 | verwacht: meteen gedimd — **na: 19S gedimd binnen 6 % van de stap (was 25 %) — 8b8b035**
- [x] L2 Kleinste nieuwe labels («spiraal», «strengen») 15 px bij 1600 px, ≈ 13 px op 1366 px | pagina: ?scene=idp stap 1 | verwacht: iets groter — **na: 20 → 23 eenheden (≈ 17 px op 1600, ≈ 14,8 px op 1366) — 18a0fa2**
- [x] L3 Fosfataselabel en Pᵢ-bol schuiven over elkaar bij het uitfaden | pagina: ?scene=ptm stap 5 (p .95) | verwacht: geen overlap — **na: fosfataselabel boven de fosfatase, Pᵢ drijft naar linksboven; geen overlap op p .1/.5/.7/.9 — c20f823**
- [x] Tweede, onafhankelijke controle (18 overzichtsbladen, NL/EN, p .05/.5/.95; 288 opnamen zonder consolefouten): alle 8 beeldfixes bevestigd. Twee nieuwe punten meteen opgelost: Engels «protein kinase» tegen de linkerrand (camera stap 3 iets naar links) en aaRS-label zonder verwijzing (wijslijn naar Ile-AMP, «(Ile-AMP)» beter leesbaar). Leeg 3D-venster in lussen = opnamefout (laadt na enkele seconden).
- [x] Vier kleine overlappen (laag, bestonden al vóór de hertekening), 30-11: ptm stap 4 — Pᵢ drijft eerst opzij en dan omhoog, label pas zichtbaar als de bol vrij is (niet meer over «Ser», p .4–.55 nagekeken); telomerase — TERT-rand 20 lager en 20 hoger, «TERT» iets naar binnen (rand raakt «hTR» en «TERT» niet meer, stap 3–5); idp — «strengen» links van de N-keten; enhancer — RNA vertrekt rechts uit Pol II en blijft buiten de DNA-lus. 60 beelden (4 scènes, alle betrokken stappen, NL/EN, b/m/e), 0 consolefouten. Tweede controle (onafhankelijk): alle vier OK.
- [x] Drie restpunten (laag, bestonden al), 30-11: telomerase — chip «Reverse transcriptase» rechts naast TERT (lager werd hij door de engine verborgen: te dicht bij de ondertitel), «TRBD» en «CTE» in het vrije deel van hun domein (niet meer op de hTR-stippellijn); enhancer — «Pol II» onder het Mediator-blok.
- [x] Schermgroottes 1280×720, 1366×768, 1920×1080, 2560×1440 (48 hertekende stappen × 4 = 192 beelden, 0 consolefouten). Daarbij gevonden en opgelost: idp stap 1 — «strengen» tegen de linkerrand op 2560 (camera iets ruimer); enhancer stap 6 — «✓ hoge transcriptie» raakte het kader «extra vinger» (kader lager gemaakt, label iets lager). Tekst die buiten de camera valt bij telomeren/glyco/chaperones/rnai is bewust (lange DNA-streng, delen van andere stappen).

## Teruggedraaid 30-11-2026 — hertekende eiwitfiguren

- [x] Op vraag van de gebruiker: de hertekeningen van 28-11 (helixkrulletjes, strengpijltjes, blokken in domeinen opgesplitst) brachten geen meerwaarde en zijn teruggedraaid. Behouden: de motieven-tekening in tertiair (β-barrel e.a.), de tekenhulpen in app/bio.js (bsecretie gebruikt vouwing()), tekstcorrecties uit de verificatieronde en de fixes van andere sessies. Ook teruggedraaid: de fix-ronde-aanpassingen die enkel bij die hertekeningen hoorden. Behouden als losse fixes: enhancer stap 6 (label vrij van het extra-vingerkader), ubiquitine (19S meteen gedimd). Gecontroleerd: 48 stappen × 2 momenten, 0 consolefouten.
- [x] Drie oude overlappen (30-11, na het terugdraaien): enhancer — RNA vertrekt rechts uit Pol II, niet meer door het Mediator-label; aaRS — op hoger «geactiveerd aminozuur» (Ile-AMP stond er dubbel); ubiquitine — eerste Ub-lijntje begint aan de rand van het K-bolletje. Beeldcontrole NL/EN, niveaucontrole 0 nieuwe meldingen.

## Ronde "niets mag zweven" (30-11-2026) — alle 2D-animaties nagekeken (828 stappen, 4 controleurs)

Bevindingen per animatie (hoog = enzym raakt zijn doelwit niet / tekst noemt iets dat ontbreekt). Werkregel: wat bindt, raakt elkaar; producten hangen aan hun bron; geen versiering (zie FIXES-afspraak 30-11).

### rnaprocessing
- [x] [hoog] stap 8 — CPSF zweeft een flink eind boven AAUAAA (gat met het RNA), CstF hangt ook net boven het GU-rijke stuk → CPSF met zijn onderkant op de AAUAAA-letters op het RNA zetten, CstF op het GU-rijke stuk, eventueel tegen elkaar en tegen de Pol II-staart
- [x] [middel] stap 1 — het cap-enzym (RNGTT·RNMT) zweeft vervaagd boven het RNA en raakt het m7G-kapje niet → het enzym op het 5'-uiteinde tekenen met het kapje in zijn greep
- [x] [middel] stap 10 — CPSF zweeft boven AAUAAA; PAP hangt boven het staarteinde in plaats van erop → PAP op het 3'-uiteinde van de groeiende poly(A)-staart zetten, CPSF op het RNA ernaast
- [x] [middel] stap 4 — U6·U5 zweeft boven het intron; nergens zichtbaar dat U6 de plaats van U1 op de GU (5'-splitsplaats) inneemt; ook het GU-label ontbreekt → U6·U5 op de GU-plek van exon 1/intron zetten, tegen U2 op de A
- [x] [middel] stap 5 — U6·U5 hangt los links in het spliceosoom en houdt het vrijgekomen uiteinde van exon 1 niet vast → U5 tegen het 3'-uiteinde van exon 1 leggen zodat duidelijk is dat het vastgehouden wordt voor de tweede knip
- [x] [middel] stap 6 — EJC zweeft boven de naad exon 1/exon 2 en raakt het mRNA niet; CBC hangt los boven het m7G → EJC op het mRNA net vóór de naad zetten, CBC tegen het kapje
- [x] [middel] stap 7 — "het tweede intron gaat eruit": er is geen intron, lasso of spliceosoom in beeld (alleen het badge-label); de EJC's en CBC zweven boven het RNA → het tweede intron als lus met spliceosoom tonen die vertrekt, EJC's op de naden op het RNA zetten
- [x] [middel] stap 9 — CPSF zweeft opnieuw boven AAUAAA → CPSF op het RNA laten zitten tot na de knip
- [x] [laag] stap 2 — capbinding CBC hangt net boven het m7G met een gat → CBC tegen het kapje

### export
- [x] [hoog] stap 1 — "ingepakt met eiwitten op kapje, naden en staart" maar CBC, beide EJC's en PABPN1 zweven allemaal los naast het mRNA → CBC op m7G, EJC's op de naden, PABPN1 op de poly(A) leggen
- [x] [hoog] stap 2 — TREX (UAP56, THO, ALYREF) zweeft als wolk boven het mRNA en "hecht zich aan het mRNA" niet → TREX-blokken tegen het mRNA bij het kapje
- [x] [middel] stap 3 — ALYREF zweeft boven het mRNA; twee roze ellipsen onder het mRNA zonder label/contact → ALYREF tegen mRNA en NXF1, roze ellipsen benoemen of laten vastzitten
- [x] [middel] stap 6 — DDX19 "trekt het transporteiwit los" maar zit naast de porie, raakt mRNA noch NXF1; losse donkere ellips rechtsboven; label "ATP" valt over "DDX19" → DDX19 op het mRNA bij NXF1, losgetrokken NXF1 ernaast, ATP-label verplaatsen
- [x] [laag] stap 7 — EJC's en PABPN1 zweven boven het mRNA i.p.v. erop → op het mRNA leggen
- [x] [laag] stap 8 — label "stopcodon" valt over de kleine ribosoomeenheid → label onder het mRNA
- [x] [laag] stap 9 — gesloten lus als stippellijn; PABPC1 zweeft net boven poly(A) → eIF4G via een echte brug laten raken met PABPC1 op de staart

### promoter
- [x] [hoog] stap 9 — tekst: een enzym zet fosfaten op de staart én de pauze-eiwitten, maar P-TEFb (CDK9) zweeft hoog boven DSIF en raakt noch DSIF noch de CTD; DSIF zweeft zelf boven Pol II → P-TEFb tegen DSIF en met een arm/kinase-contact bij de CTD; DSIF op het oppervlak van Pol II
- [x] [middel] stap 3 — TFIIB ("overbrugt naar Pol II") zweeft boven het DNA en raakt TBP noch DNA; TFIIA ("stabiliseert TBP") hangt los links van TBP → TFIIB tegen TBP en op BREd; TFIIA tegen TBP
- [x] [middel] stap 4 — TFIIB zweeft nog steeds tussen TBP en Pol II zonder één van beide te raken, dus de "brug" is niet zichtbaar → TFIIB laten raken aan TBP én aan Pol II
- [x] [middel] stap 8 — "twee eiwitten houden het enzym vast": DSIF en NELF hangen los boven Pol II met een gat ertussen → DSIF en NELF op Pol II leggen, NELF tegen DSIF
- [x] [laag] stap 4 — pijltje "activatoren" wijst naar leegte; de activatoren zelf ontbreken → klein activatoreiwit op een (verre) DNA-plek tekenen waar Mediator tegenaan ligt, of de pijl weglaten
- [x] [laag] stap 8 — Pol II valt over de labels MTE/DPE en loopt tegen de rechterrand → figuur iets naar links of labels verbergen onder Pol II

### histonmod
- [x] [hoog] stap 3 — de schrijver (HAT) ligt als vage vlek onder de staart, ver van elke lysine, terwijl er acetyl op vijf lysines komt → HAT tegen de lysine die op dat moment acetyl krijgt (bv. K14), met het nieuwe ac-vlagje direct op het contactpunt
- [x] [middel] stap 4 — wisser (HDAC) zweeft onder K18 zonder contact → HDAC op de lysine leggen waar het ac-vlagje verdwijnt
- [x] [middel] stap 5 — schrijver (KMT) zweeft rechts onder de staart, niet bij K4 waar me3 verschijnt → KMT tegen K4
- [x] [middel] stap 6 — PRC2 en SUV39H1 liggen ver onder de staart, zonder contact met K27 en K9 → PRC2 tegen K27 en SUV39H1 tegen K9, onder hun me3-vlagje
- [x] [middel] stap 7 — de lezers (bromodomein, PHD-vinger) hangen met een gat onder K14 en K4 → het "kommetje" van elke lezer rond het ac- resp. me3-merkteken laten sluiten
- [x] [laag] stap 1 — label "nucleosoom met 8 N-staarten" wordt door de onderrand afgesneden → hoger plaatsen

### rt
- [x] [hoog] stap 2 — RT (paarse klomp) hangt los linksonder, onder het R-blok, en raakt noch het tRNA-startstukje noch het groeiende (−)-DNA → RT op de plek leggen waar het roze DNA groeit (3'-uiteinde van de nieuwe streng op het RNA), met het tRNA tegen zich aan
- [x] [hoog] stap 3 — RT + RNase H zweven linksboven, boven de stippellijn van afgebroken RNA; ze raken het RNA/DNA-hybride niet → het RNase H-deel moet op het hybride liggen, precies op de plek waar het RNA in stippen uiteenvalt
- [x] [middel] stap 1 — de ondertitel noemt twee RNA-kopieën en het enzym RT, maar het beeld toont één RNA-streng en geen RT → tweede (kleinere/vage) RNA-kopie en de RT-klomp tonen, of de ondertitel aanpassen
- [x] [middel] stap 5 — RT zweeft links naast het begin van de (−)-DNA-streng, zonder contact → RT op het uiteinde van de streng zetten (of op het overgebleven PPT-stukje, dat de volgende stap nodig heeft)
- [x] [middel] stap 6 — de (+)-DNA-streng groeit vanaf de PPT, maar er is geen RT in beeld die hem maakt → RT op het groeiende uiteinde van de lichtroze (+)-streng leggen
- [x] [laag] stap 7 — de ondertitel zegt dat RT beide strengen afmaakt, maar RT ontbreekt → RT op een van de gepaarde PBS-uiteinden tonen

### signaal
- [~] Toelichting: signaal heeft `overview: { step: 4 }` — de engine toont altijd één eindbeeld; de stappen worden nooit afgespeeld. Beslist 30-11: zo laten (overzichtsscène met één eindbeeld).
- [~] [hoog] stap 4 — alle 8 stappen tonen exact hetzelfde eindbeeld; "cortisol glipt door het membraan" is niet te zien (cortisol zit al in GR, niets steekt het membraan over) → cortisolmolecule in/door de lipidenlaag tekenen en pas in deze stap in de GR laten aankomen
- [~] [hoog] stap 7 — "in de kern zetten eiwitten op het DNA genen aan, mRNA" maar op het DNA onderaan zit geen enkel eiwit en er is geen mRNA → transcriptiefactor (bv. GR-dimeer) op de DNA-helix + Pol II met een mRNA-staart eraan
- [~] [middel] stap 1 — HSP90-ring (teal) zweeft naast de GR in plaats van eromheen; GR bevat al cortisol vóór stap 4 → chaperonne rond de lege GR laten sluiten, cortisol pas later erin
- [~] [middel] stap 6 — "eiwitten geven het signaal door als estafette" maar er gebeurt niets onder de receptoren (geen keten van eiwitten die elkaar raken) → korte keten kinasen die elkaar raken van receptor naar kernporie, of verwijzen naar mapk
- [~] [middel] stap 8 — "kettingreactie tot het gen FOS" niet in beeld; FOS-gen ontbreekt → FOS-gen op het DNA markeren met ERK/Elk-1 erop

### mapk
- [x] [hoog] stap 4 — Raf zet fosfaten op MEK maar MEK zweeft ver onder Raf; ADP hangt los in de lucht → MEK tegen Raf aanleggen tijdens fosforylering, ADP vlak naast Raf
- [x] [hoog] stap 5 — MEK zet fosfaten op ERK maar MEK en ERK raken elkaar niet (duidelijk gat), ADP zweeft los → MEK moet tegen ERK liggen met de P-overdracht op de T/Y; ADP aan MEK laten vrijkomen
- [x] [middel] stap 2 — SOS "wrikt GDP los" maar SOS raakt Ras niet (gat tussen SOS en Ras-GTP) → SOS tegen Ras aanleggen
- [x] [middel] stap 7 — "zet het fosfaat op gen-schakelaars" maar in de kern is geen DNA/Elk-1 te zien, ERK stopt net onder de porie → Elk-1 op een stukje DNA tekenen met ERK ertegen
- [x] [middel] stap 8 — GAP zweeft onder Ras-GDP zonder contact; fosfatase zweeft los en raakt geen ERK; label "Raf dissocieert" valt over GAP-label → GAP op Ras leggen, fosfatase tegen een ERK-P-P met een P eraf; label verschuiven

### adenouit
- [x] [hoog] stap 3 — het label "ribosomen" wijst naar niets (geen ribosomen in beeld); pentonbasis, vezel en het hexontrimeer zweven los in cytosol en kern; de helper 100K ontbreekt → ribosomen op een mRNA in het cytosol met de nieuwe eiwitten eraan; 100K als eiwit dat het hexontrimeer vasthoudt
- [x] [middel] stap 2 — de late mRNA's hangen als losse krullen boven het virus-DNA; ze zitten niet vast aan het DNA en er is geen polymerase → Pol II-bolletjes op het virus-DNA achter de late promoter, met elk mRNA aan zijn eigen polymerase (kerstboom)
- [x] [middel] stap 4 — "een schaar van het virus knipt" (adenaïne) is enkel een label, dat over het kernmembraan valt; ook "virion in assemblage" ligt op het membraan; het hexontrimeer zweeft naast het partikel → adenaïne als klein eiwit in/op het partikel tonen, het trimeer tegen het partikel zetten, labels van het membraan af
- [x] [laag] stap 1 — de chip "Golgi" valt over het label "Golgi" (ook in stap 6 en 8) → één van beide weghalen of verplaatsen
- [x] [laag] stap 6 — de route ER → Golgi → kernmembraan is niet zichtbaar (geen ADP in ER of Golgi); de virions linksboven botsen tegen de rand van het kader → ADP ook in het ER- en Golgi-membraan tonen of met een pijl volgen; virions binnen het kader houden

### rnai
- [x] [hoog] stap 2 — Drosha zweeft links van de haarspeld en de twee DGCR8's zweven rechtsonder; niemand raakt de voet van de stam; het label "Drosha–DGCR8" valt over de stam; de afgeknipte flanken ontbreken → Drosha en DGCR8 als één complex om de voet van de stam leggen, de losgeknipte flankstukken ernaast, label naast de stam
- [x] [hoog] stap 7 — CCR4-NOT en GW182 zweven boven AGO2 zonder contact; de stippellijn eindigt aan een 3'-uiteinde zonder poly(A)-staart → GW182 tegen AGO2, CCR4-NOT aan GW182 én op een zichtbare poly(A)-staart die korter wordt
- [x] [middel] stap 3 — Exportin-5 is een ovaal boven de haarspeld in plaats van eromheen; Ran zweeft er los links naast; de haarspeld zit al ver voorbij de porie → Exportin-5 om de haarspeld, Ran-GTP eraan vast, het geheel in of net uit de kernporie
- [x] [middel] stap 5 — "de andere streng wordt verwijderd": er is maar één streng in beeld, de passagiersstreng ontbreekt → de tweede streng even aan AGO2 laten zitten en van AGO2 laten wegdrijven
- [x] [laag] stap 4 — TRBP zweeft onder Dicer zonder contact; de afgeknipte lus is niet te zien → TRBP tegen Dicer zetten; de lus kort los naast Dicer tonen

### bgen
- [x] [hoog] stap 5 — titel "hier landt het ribosoom" en ondertitel "daar bindt het ribosoom", maar er is geen ribosoom in beeld; het mRNA-stukje (AGGAGG…AUG) zweeft bovendien los boven het DNA, zonder bron → kleine ribosoomsubeenheid tekenen die met zijn RNA op de AGGAGG-reeks zit, met het AUG in de startpositie; het mRNA laten vertrekken van een RNA-polymerase op het DNA (of het DNA hier weglaten)
- [x] [middel] stap 4 — activator (CAP) zweeft linksboven naast het DNA, niet op het DNA en niet bij de promoter → CAP op het DNA vlak vóór −35 zetten (raakt het DNA), eventueel met contact naar de σ-factor/polymerase
- [x] [middel] stap 6 — de RNA-haarspeld staat rechtop op het DNA en hangt aan geen RNA of polymerase → de haarspeld vormen in een RNA-streng die uit een RNA-polymerase op de terminator komt (UUUU-stuk aan het DNA)
- [x] [laag] stap 2 — de σ-factor staat alleen op de promoter, zonder RNA-polymerase → de σ-factor als deel van een (vage) RNA-polymerasevorm tekenen
- [x] [laag] stap 8 — DnaA wordt genoemd maar niet getekend → kleine DnaA-eiwitten op oriC

### nmd
- [x] [hoog] stap 5 — de tekst zegt dat het controle-eiwit (UPF1) het achtergebleven merkteken raakt, maar UPF1 zit los naast het 80S en raakt UPF2 niet (enkel een stippellijn); UPF2/UPF3B zweven boven de EJC met een gat ertussen → UPF1 aan het 80S, UPF2 op UPF1, UPF3B op UPF2 en de EJC tegen UPF3B: één aaneengesloten brug 80S–UPF1–UPF2–UPF3B–EJC
- [x] [middel] stap 6 — dezelfde losse keten: UPF2 hangt enkel via een stippellijn aan UPF1, UPF3B raakt de EJC niet → de brug UPF1–UPF2–UPF3B–EJC van stap 5 laten staan; SMG1 tegen UPF1 waar de P's verschijnen
- [x] [middel] stap 7 — "vlak bij het foute stopsein doorgeknipt": het knipenzym (SMG6) en de knip zelf zijn niet in beeld, enkel exosoom en XRN1 aan de uiteinden → SMG6 op het mRNA bij het vroege stopcodon tekenen, met de breuk op die plek, en exosoom/XRN1 aan de twee nieuwe uiteinden
- [x] [laag] stap 8 — los paars bolletje boven het mutante mRNA (tussen exon 2 en 3) zonder label of functie → weglaten of als EJC op het mRNA leggen met label

### mrnaafbraak
- [x] [hoog] stap 3 — CCR4-NOT (deadenylering) zweeft boven het staarteinde; miRNA·AGO2 zweeft onder het mRNA, los van het 3'-UTR → CCR4-NOT op het poly(A)-uiteinde laten zitten (staart in het enzym), miRNA·AGO2 met zijn miRNA op een plekje in het 3'-UTR en via een lijn/contact aan CCR4-NOT
- [x] [middel] stap 4 — DCP2 (onder het 5'-uiteinde) raakt het RNA niet; het label "DCP2" staat er dubbel (pil + losse tekst) → DCP2 tegen het 5'-uiteinde leggen waar het kapje net af is; de losse tekst "DCP2" weghalen
- [x] [laag] stap 1 — de gesloten lus is enkel een stippellijn; eIF4G en PABPC1 raken elkaar niet → aanvaardbaar als schema, eventueel eIF4G-arm tot tegen PABPC1 laten reiken
- [x] [laag] stap 7 — DDX6, XRN1 en LSm1-7 in de P-body raken de mRNA's niet → elk eiwit op een mRNA-draad leggen

### ner
- [x] [hoog] stap 6 — ERCC1-XPF en XPG zweven boven de streng; de schaartjes staan los van de enzymen → beide nucleasen op de knipplaatsen leggen, schaar in het enzym
- [x] [hoog] stap 8 — "een polymerase vult het gat" maar er is geen polymerase; de ligase zweeft boven de streng zonder de naad te raken → polymerase op het gat + ligase op de laatste naad
- [x] [laag] stap 3 — TFIIH hangt boven de beschadigde base i.p.v. op de splitsing van de strengen → TFIIH op de vork tussen open en dicht DNA

### viruskopie
- [x] [hoog] stap 6 — "nieuw viraal RNA" = vier losse oranje krulletjes rechtsboven die nergens aan vastzitten en niet uit de porie komen → nieuwe RNA-strengen laten uitlopen vanuit de nsp3-porie, met één streng op een ribosoom en één bij een (verwijzing naar) nieuw virusdeeltje
- [x] [middel] stap 4 — "de stukken bouwen een kopieermachine": de RTC (nsp12) zweeft los rechts, de stukken blijven ver weg boven het RNA; er is geen verband tussen stukken en machine → enkele gekleurde stukken tegen/in de RTC tekenen (zelfde kleuren als de nsp-streepjes) en de RTC tegen het RNA-uiteinde leggen
- [x] [laag] stap 4 — het RTC-bolletje valt over het label "S·E·M·N: later, via subgenomische mRNA's" → RTC iets lager of label verschuiven

### assemblage
- [x] [hoog] stap 4 — "een blaasje met virussen versmelt met het celmembraan": er is geen blaasje; één los virion staat zomaar buiten de cel en het ERGIC is leeg → een blaasje met virions tonen dat aan de binnenkant tegen het celmembraan ligt en opengaat, het vrijgekomen virion aan die opening
- [~] [middel] stap 3 — het nieuwe virion staat al kant-en-klaar in het ERGIC; er is geen afknoppend membraan en de RNA+N-kluwens zweven onveranderd in het cytosol → een kluwen tegen het ERGIC-membraan leggen met het membraan dat er (met spikes) omheen naar binnen afknopt
- [x] [laag] stap 2 — de RNA+N-kluwens zweven los tussen ER en Golgi, zonder bron → kluwen vanaf een replicatieplek of vlak bij het ER-membraan laten ontstaan

### replisoom
- [x] [hoog] stap 8 — Ligase I zweeft hoog boven het DNA, met een duidelijk gat; het enzym dat het flapje wegknipt (FEN1) ontbreekt helemaal → Ligase I op de naad tussen twee Okazaki-stukken leggen; FEN1 even op het flapje laten zitten voor het verdwijnt
- [x] [laag] stap 4 — een losse "5'" rechts (x≈1555) hangt boven niets → label weghalen of bij een strenguiteinde zetten
- [x] [laag] stap 9 — de foute base die weggeknipt wordt, is niet te zien (geen losgeknipte base) → de verkeerde base kort los naast het knippende deel van Pol ε tonen

### glyco
- [x] [hoog] stap 4 — "een enzym zet de hele boom op de asparagine": OST zit ≈200 px hoger in het membraan en raakt de keten of de Asn niet; de boom staat al op de Asn → OST tegen de keten op de Asn-plek, met de boom op weg van dolichol-PP naar de Asn
- [~] [middel] stap 6 — "het eiwit laat even los": het zit nog vast aan calnexine; UGGT is enkel tekst → het eiwit los van calnexine tonen; UGGT als eiwit dat de glucose terugzet op de boom
- [x] [laag] stap 5 — de enzymen die 2 glucoses wegknippen en de weggeknipte glucoses ontbreken → twee losse blauwe glucosebolletjes bij een glucosidase naast de boom

### seleno
- [x] [hoog] stap 3 — eEFSec·GTP zweeft als los ovaal boven tRNA-Sec en SBP2 en raakt geen van beide; de tekst zegt dat de lus via SBP2 "een speciale helper met het tRNA" roept → eEFSec moet het tRNA-Sec vasthouden (aan de acceptorarm/Sec) en zelf tegen SBP2 op de SECIS-lus aanliggen
- [x] [middel] stap 4 — "de speciale helper levert het tRNA af": eEFSec is in beeld verdwenen; alleen een stippellijn van SBP2 naar het ribosoom → eEFSec met tRNA-Sec bij de A-plaats tonen (tegen het ribosoom), contact met SBP2 via de stippellijn
- [x] [laag] stap 2 — de twee enzymen (PSTK, SepSecS) en SerRS zijn enkel pijllabels, geen vormen die het tRNA raken → kleine enzymvorm op de acceptorarm bij elke pijl

### disulfide
- [x] [hoog] stap 4 — PDI geeft de brug door, maar het hangt ~100 px boven het eiwit; de actieve plaatsen (SH SH) raken Cys 12/Cys 58 niet → het a-domein van PDI met zijn actieve plaats tegen het Cys–Cys-paar leggen (in de eindstand mag het pas net loskomen)
- [x] [middel] stap 5 — Ero1 zweeft naast PDI zonder de actieve plaats van het a'-domein te raken; "O2 → H2O2" hangt los rechtsboven → Ero1 tegen de actieve plaats van PDI leggen en O2 → H2O2 aan Ero1 (FAD) koppelen
- [x] [laag] stap 3 — "naar een acceptor": er is geen acceptor te zien → verwijzen naar PDI van stap 4 of een vage acceptorvorm tonen

### er
- [x] [hoog] stap 7 — schaartje staat aan het N-uiteinde ver in het lumen, terwijl signaalpeptidase (SPC) aan het membraan zit; het afgeknipte label "blijft in het membraan" is niet te zien → knip ter hoogte van SPC aan het kanaal, signaalpeptide als stukje in het membraan
- [x] [middel] stap 1 — SRα zweeft boven SRβ zonder contact (ook stap 2, 3, 6, 7, 8) → SRα op SRβ laten zitten

### idp
- [x] [hoog] stap 5 — PKA zweeft vaag ver boven de KID-keten, met "ATP → ADP" ernaast; het fosfaat zit al op Ser133 zonder dat het enzym die serine raakt → PKA op Ser133 leggen (met ATP/ADP in PKA), fosfaat overdragen
- [x] [laag] stap 1 — het label "ongeordende regio (IDR)" staat ver rechtsboven, los van de groene staart → label bij de staart zetten

### vergelijk
- [x] [hoog] stap 7 — "één mRNA, drie eiwitten": de drie eiwitketens zweven tussen DNA en mRNA, er staat geen ribosoom op het mRNA → per gen een 70S-ribosoom op het oranje mRNA tekenen, met elk eiwit uit zijn eigen ribosoom (zoals in stap 6)
- [x] [laag] stap 2 — splicing is alleen een woord; geen intron dat eruit gaat → een kleine intronlus die van het mRNA loskomt

### ifnb
- [x] [middel] stap 2 — tekst noemt boodschapper (cGAMP) en STING die IRF3 activeren, maar cGAMP ontbreekt en IRF3-P zweeft bovenaan, ver van STING (dat half onder de rand valt) → cGAMP-bolletje van cGAS naar STING, IRF3 tegen STING (via TBK1) en daarna pijl naar de kern; STING volledig in beeld
- [x] [middel] stap 3 — het mRNA (oranje) hangt los in de kern en begint niet aan de polymerase op het IFNB1-gen; CBP is enkel een vage ellips achter de labels → mRNA laten vertrekken uit Pol II op het startpunt; CBP als eiwit tegen het enhanceosoom
- [x] [middel] stap 5 — "blaasjes brengen IFN-β naar buiten" maar er zijn geen blaasjes; IFN-β staat al buiten zonder weg vanaf het Golgi → één of twee blaasjes met IFN-β tussen Golgi en celmembraan, één dat met het membraan versmelt
- [x] [middel] stap 7 — de drie mRNA's van de afweergenen zweven los boven het DNA; geen polymerase → mRNA's laten vertrekken uit een Pol II net na de startpijl van het ISRE-gen
- [x] [laag] stap 3 — het adenovirus botst tegen de kernenvelop en de rechterrand → virus kleiner of weg uit dit zoombeeld
- [x] [laag] stap 5 — cGAS hangt nog half in beeld bovenaan zonder functie → weglaten in dit zoombeeld

### mmp1
- [x] [middel] stap 2 — "daarna wordt het gen afgelezen": mRNA vertrekt vanuit de startvlag zonder RNA-polymerase → Pol II op het MMP1-gen na de vlag, mRNA uit Pol II
- [x] [middel] stap 3 — labels "propeptide" en "katalytisch domein (Zn²⁺)" overlappen ("propeptickatalytisch") → labels uit elkaar zetten
- [x] [middel] stap 4 — "blaasjes brengen MMP-1 via het Golgi naar buiten": geen blaasjes in beeld; pro-MMP-1 staat al klein buiten → blaasjes ER→Golgi→membraan met MMP-1 erin
- [x] [middel] stap 6 — "een ander knipenzym, zoals MMP-3, knipt het propeptide weg": MMP-3 ontbreekt en het propeptide verdwijnt gewoon → MMP-3 tegen het propeptide tekenen en het geknipte propeptide wegdrijven
- [x] [laag] stap 5 — het hemopexinedomein ligt los van het verbindingsstukje (klein gat) → linker tot aan het hemopexinedomein laten doorlopen
- [x] [laag] stap 7 — het katalytisch domein raakt het collageen net niet op de knipplek (Gly-Ile) → katalytisch domein met het zink op de knipplek leggen

### kernimport
- [x] [middel] stap 1 — "motoreiwit heeft het virus gesleept" maar er is geen motoreiwit; microtubulus eindigt los naast de capside → dyneïne tussen microtubulus en capside tekenen
- [x] [middel] stap 8 — label "vast aan Nup358 én aan het capside" maar kinesine verbindt enkel microtubulus en capsidebrokken; Nup358 (porievezel) wordt niet geraakt → kinesine-arm laten vastzitten aan een cytoplasmatisch filament van de porie
- [x] [laag] stap 3 — grote oranje bol "groot" zweeft los boven de porie zonder receptor → laten botsen tegen de FG-laag of NLS-label tonen
- [x] [laag] stap 9 — label "Viraal dsDNA — in 3D" valt over de onderkant van het kernmandje → label naast het virale DNA zetten

### genregulatie
- [x] [middel] stap 4 — p300/CBP zweeft boven het DNA en raakt geen nucleosoom of activator, terwijl hij acetylgroepen aanhangt → p300/CBP op de activator en tegen een nucleosoom
- [x] [middel] stap 5 — "seint door naar het enzym dat RNA maakt" maar Pol II ontbreekt aan de promoter → Pol II op TATA/+1 tekenen
- [x] [middel] stap 6 — Mediator overbrugt de lus maar raakt aan promoterzijde niets (geen Pol II/TFIID) → Mediator tegen Pol II op de promoter
- [x] [middel] stap 7 — in de silencer-inzet zweeft de repressor boven zijn bindplaats en zweeft HDAC los met een pijl → repressor op het gestippelde vak, HDAC tegen repressor en nucleosoom

### steroid
- [x] [middel] stap 5 — "transporteiwitten (importine) herkennen het label": importine is enkel een vaag label, geen eiwit; receptor zakt bovendien onder de onderrand → importine α/β als eiwit op het NLS-blokje tekenen, samen in de kernporie; figuur hoger
- [x] [middel] stap 7 — het helper-eiwit heet in beeld "chaperones (co-activatoren)", terwijl chaperones in stap 4 net loslieten; het raakt Pol II niet → label "co-activatoren" en de co-activator laten raken aan receptor én Pol II
- [x] [laag] stap 4 — NLS-blokje zweeft boven de receptor in plaats van eraan vast → NLS als deel van de receptor tekenen
- [x] [laag] stap 6 — label "responselement (GRE)" staat dubbel met "(GRE)" eronder → één label

### virus
- [x] [middel] stap 6 — "DNA-virussen gaan naar de kern": er is geen kern in beeld, enkel een knop "kernporie" → stuk kernenvelop met porie tekenen en het virale DNA ernaartoe laten wijzen
- [x] [laag] stap 2 — de receptoren steken dwars door de adenovirus-capside en de HIV-envelop i.p.v. dat de vezeltop/spike erop landt → vezeltop van het adenovirus en een spike van HIV op de top van de receptor laten eindigen
- [x] [laag] stap 6 — losse receptorstaartjes hangen bovenaan in beeld zonder membraan → weglaten of membraan mee in beeld
- [x] [laag] stap 7 — "de cel bouwt nieuwe virussen" maar oud capside, viraal DNA en RNA hangen nog los in het cytosol zonder verband met de nieuwe deeltjes → nieuwe capsiden in de cel laten vullen met DNA/RNA vóór ze vrijkomen

### misvouwing
- [x] [middel] stap 1 — de ubiquitineketen (Ub-Ub-Ub-Ub) zweeft los rechts; het misgevouwen eiwit krijgt ze niet; proteasoom ontbreekt → Ub-keten aan het misgevouwen eiwit hangen en het geheel tegen een proteasoom tekenen
- [x] [middel] stap 6 — "de foute vorm zet de normale vorm om": er zijn enkel twee PrPSc, geen normaal PrPC dat omgezet wordt → een PrPC (groen, andere vorm) tegen een PrPSc tekenen dat halverwege omklapt
- [x] [laag] stap 3 — labels "kern" en "met zaadkern (seed)" overlappen → uit elkaar
- [x] [laag] stap 7 — los paars eiwit rechts naast het ATF6-blaasje zonder label of verbinding → als vrijgekomen ATF6-stuk met pijl naar de kern labelen, of weglaten

### supercoiling
- [x] [middel] stap 5 — "vooral rond de nucleosomen" staat enkel in een legendekader; op het DNA zelf zit geen nucleosoom → één of twee nucleosomen op de DNA-lijn zelf (DNA om een histonschijf gewikkeld)
- [x] [middel] stap 8 — TOP2 zit op het DNA, maar het "andere DNA" dat er doorgehaald wordt en de dubbelstrengsknip zijn niet te zien; ATP ontbreekt → een tweede DNA-segment dat door de geopende TOP2-poort steekt, met een zichtbare knip in de eerste helix
- [x] [laag] stap 3 — "na een knip twee slagen terugdraaien": geen knip of enzym in beeld, enkel een stippelcirkel rond het anker → kleine onderbreking in één streng tonen
- [x] [laag] stap 7 — TOP1 zit op het DNA, maar de knip in één streng is niet zichtbaar → een korte onderbreking in één streng onder TOP1 tonen

### ribogenese
- [x] [middel] stap 5 — "het RNA wordt geknipt, opvulstukken worden afgebroken": geen knip of spacerstukjes; het label "SSU-processoom (90S) + U3" hangt boven niets → het 47S-RNA met knippen en losse spacerstukjes tonen; het SSU-processoom als complex om het pre-18S-deel
- [x] [middel] stap 6 — "≈80 eiwitten worden binnengebracht": enkel een label, er komen geen r-eiwitten door de kernporiën; het 5S-RNA heeft geen zichtbare weg van het 5S-gen naar de pre-60S → enkele r-eiwitbolletjes door een porie naar de pre-subeenheden; het 5S-RNA aan Pol III op het 5S-gen laten ontstaan
- [x] [middel] stap 7 — de pre-40S en pre-60S zweven al ver buiten de kern; ze gaan niet door een porie en de transporteiwitten ontbreken → een pre-subeenheid in een kernporie tonen met een exportine eraan vast
- [x] [laag] stap 4 — de chip "Nucleolus" valt over het label "C/D-box-snoRNA" → chip verplaatsen

### cel
- [~] [middel] stap 4 — "virus reist langs sporen naar de kern" maar het virus ligt nog in het blaasje bij het centrosoom, niet op een microtubulus of aan de kern → virus op een microtubulus tot aan de kernporie
- [~] [middel] stap 7 — "mRNA verlaat de kern, ribosomen lezen het" maar beeld identiek aan stap 1; geen mRNA dat uit een kernporie komt → mRNA-draad van kernporie naar de ribosoomgroepjes
- [~] [laag] stap 3 — alle 7 stappen tonen hetzelfde eindbeeld; opname door blaasje niet herkenbaar anders dan stap 1 → per stap het genoemde object uitlichten/bewegen

### endocytose
- [x] [middel] stap 2 — "klathrine vormt een gebogen mandje" maar de triskelions zweven los rond de put, raken het membraan niet en vormen geen rooster → triskelions als aaneengesloten mantel tegen de cytosolkant van de put
- [x] [middel] stap 6 — "proteïne VI steekt in het membraan" maar de oranje boogjes zweven in het gat, niet in de membraanwand; capside staat er los naast → boogjes in de gescheurde membraanrand plaatsen, vast aan de capside
- [x] [laag] stap 9 — capside zweeft los richting een vak "kernporie" zonder spoor → capside op een microtubulus naar de porie

### replicatie
- [x] [middel] stap 3 — korte cyaan stukjes nieuw DNA zweven midden in de bel, los van de matrijsstrengen; geen polymerase → nieuwe stukjes tegen de matrijs aan met een polymerase eraan
- [x] [laag] stap 2 — ORC/Cdc6 staan gestapeld bovenop MCM i.p.v. op het origin-DNA → ORC op het DNA naast de MCM-ringen
- [x] [laag] stap 4 — strengen "groeien" maar er is geen polymerase aan de vork → polymerase achter de CMG op elke streng

### golgi
- [x] [middel] stap 5 — suikers (blauw vierkant, gele bol, paarse ruit) zweven los naast het TGN, niet aan een eiwit; enzymen per schijf niet getoond; tekstvakken liggen over de cisternen → suikers aan het groene vrachteiwit hangen in de schijf, tekstvakken naast de stapel
- [x] [middel] stap 7 — "opslagkorrels wachten op een signaal" maar er ligt geen korrel aan het membraan; roze bolletjes zweven buiten de cel naast Ca²⁺ → korrel tegen het membraan, Ca²⁺ ertegen, inhoud pas dan naar buiten
- [x] [middel] stap 8 — label "M6P-receptor + enzym" wijst naar niets; geen blaasje met receptor+enzym dat naar het endosoom gaat → blaasje met receptor en oranje enzym dat aan het endosoom raakt

### kern
- [~] [middel] stap 4 — "de twee delen van het ribosoom ontstaan hier": het beeld is identiek aan stap 1–3; er komen geen subeenheden uit de nucleolus → kleine en grote subeenheid vanuit de nucleolus naar een kernporie laten bewegen
- [~] [middel] stap 6 — "het mRNA verlaat de kern via een kernporie": er gaat geen mRNA door een porie, het beeld is weer identiek aan de vorige stappen → een mRNA van de kerstboom door een kernporie naar de ribosomen laten gaan
- [x] [laag] stap 7 — virus-DNA "wordt gewoon afgelezen", maar er hangt geen polymerase of RNA aan de roze virus-DNA-lijn → één polymerase met een kort RNA op het virus-DNA zetten

### translatie
- [x] [middel] stap 15 — ABCE1 zweeft in de lege ruimte tussen de 60S en de 40S en raakt geen van beide → ABCE1 op het grensvlak van de subeenheden, tegen de 40S of de 60S aan
- [x] [middel] stap 2 — het tRNA met eIF2-GTP hangt boven het mRNA; het anticodon raakt het mRNA en de 40S niet; eIF4F raakt de 5'-cap net niet → eIF4F op de m7G-cap, tRNA + eIF2 vast op de 40S over het mRNA
- [x] [middel] stap 9 — "een hulpeiwit schuift het ribosoom" (eEF2) ontbreekt → eEF2 in plaats A van het ribosoom tonen

### mito
- [~] [middel] stap 3 — het kader voor het TOM-complex (PDB 7CP9) is helemaal leeg; er is geen structuur te zien (ook in stap 4) → nakijken of het 3D-model laadt; anders een eenvoudige tekening van het TOM-complex als terugvaloptie
- [x] [middel] stap 7 — MPP hangt onder het uiteinde van de keten zonder het knippunt te raken; het afgeknipte label zweeft los en vaag → MPP op de keten op de overgang groen/rood, het label net los ervan
- [x] [middel] stap 8 — "een helper trekt de rest van de keten naar binnen": mtHsp70 zit los in de matrix met een al gevouwen eiwit, ver van TIM → mtHsp70 aan TIM op de matrixkant, op de keten die nog door de poort loopt

### crispr
- [x] [middel] stap 1 — "ze knippen een stukje uit het faag-DNA": er is geen eiwit dat knipt; het stukje zweeft los boven het faag-DNA → Cas1–Cas2 als complex dat het uitgeknipte stukje vasthoudt
- [x] [middel] stap 3 — de crRNA's zweven als losse krulletjes; er is geen overschrijving van de rij en geen knip → een lang RNA vanaf de CRISPR-rij, dat in gidsen geknipt wordt (gidsen eerst nog aan elkaar)
- [x] [laag] stap 5 — Cas zit op het faag-DNA, maar het DNA is niet doorgeknipt → een onderbreking in het faag-DNA bij Cas tonen

### gpcr
- [x] [middel] stap 5 — "ATP → cAMP": er is geen ATP te zien en de cAMP-wolk begint niet aan adenylylcyclase maar hangt los in het cytosol → een ATP-molecuul in de onderkant van adenylylcyclase tekenen en de cAMP-stroom vanaf dat enzym laten vertrekken
- [x] [middel] stap 8 — co-activator CBP hangt boven CREB-P met een gat ertussen, en raakt Pol II ook niet → CBP met de onderkant op het fosfaat van CREB leggen en de andere kant tegen Pol II (brug), zodat zichtbaar is dat het fosfaat de helper aantrekt
- [x] [middel] stap 9 — PDE zweeft alleen in het cytosol zonder cAMP of AMP; er wordt niets afgebroken; het losse mRNA-krulletje rechtsonder hangt nergens aan → PDE met een cAMP in zijn opening en een AMP dat eruit komt; het mRNA weglaten of laten vervagen bij het gen

### nucleolus
- [x] [middel] stap 5 — de twee snoRNP's (box C/D en H/ACA) zweven onder het 47S pre-rRNA en raken de gemarkeerde modificatieplekken niet → elk snoRNP met zijn gids-RNA tegen het pre-rRNA leggen, precies onder één van de gele/rode spelden
- [x] [middel] stap 6 — de geknipte 18S/5.8S/28S/5S-stukken zweven als losse balkjes boven pre-40S/pre-60S, zonder verband met die deeltjes → de rRNA-stukken in of tegen de juiste deeltjes laten zakken (18S in pre-40S, 5.8S+28S+5S in pre-60S), met de eiwitten eromheen
- [x] [middel] stap 7 — "exportine CRM1" is een groot label/pil op het membraan en houdt geen enkel ribosoomdeel vast; pre-40S en pre-60S hangen los onder de porie → CRM1 als eiwit tekenen dat aan pre-60S (en pre-40S) vasthangt terwijl het deeltje door de kernporie gaat

### ubiquitine
- [x] [middel] stap 3 — "E1 geeft het label door aan E2" maar E1 hangt ver van E2; label "E2~Ub" afgesneden aan de onderrand → E1 tegen E2 met Ub op de overgang; label hoger
- [x] [laag] stap 2 — "met energie uit ATP" maar geen ATP in beeld → ATP/AMP bij E1

### chaperones
- [x] [middel] stap 4 — "een ander eiwit (NEF) ruilt ADP voor ATP": NEF is een vage vlek in de hoek, ver van het NBD → NEF tegen het NBD van Hsp70 leggen
- [x] [laag] stap 6/7/8 — label "GroEL: 2 ringen × 7 subeenheden" door de onderrand afgesneden → hoger plaatsen

### vouwing
- [x] [middel] stap 1 — Hsp70 zweeft onder de nieuwe keten zonder contact → Hsp70 op een waterschuw stuk van de keten laten zitten
- [x] [laag] stap 8 — de chaperonine (TRiC) is leeg; aggregaat los ernaast → keten in de kooi tekenen

### bsecretie
- [x] [middel] stap 5 — signaalpeptidase zweeft naast SecYEG en raakt de keten niet; het afgeknipte label is nergens te zien → peptidase op de knipplek aan de periplasmakant, en het losse signaalpeptide in het membraan laten achterblijven
- [x] [laag] stap 7 — het type I-product (groene keten) hangt los boven TolC → keten laten uitkomen uit de top van TolC

### mutaties
- [x] [middel] stap 4 — "hemoglobines klitten aaneen tot vezels": er zijn enkel een tekstkader en een chip, geen vezel → een kleine rij aaneengeklitte hemoglobinebolletjes (HbS-vezel) of een sikkelvormige rode bloedcel tonen
- [x] [laag] stap 6 — het mRNA valt in stukjes uiteen zonder dat iets het afbreekt; de EJC's zweven boven de stukjes → EJC's op het mRNA laten zitten en een afbrekend enzym (bv. aan een uiteinde) tonen

### breplicatie
- [x] [middel] stap 3 — de ondertitel noemt DNA-polymerase III, maar in de close-up van de vork staat enkel de helicase → Pol III op elk van de twee nieuwe strengen achter de helicase tonen
- [x] [laag] stap 5 — "elke dochtercel krijgt er één", maar beide ringen zitten in één onverdeelde cel → een insnoering tussen de twee ringen tonen

### gyraseremmers
- [x] [middel] stap 1 — "haalt een ander stuk DNA door de opening": er is maar één DNA-lijn, er wordt niets doorgehaald en de knip is niet zichtbaar → een tweede DNA-segment dat door de open gyrasepoort steekt
- [x] [middel] stap 4 — "het chromosoom valt in stukken", maar de ring is nog heel → de ring onderbroken tonen bij elk vastgezet gyrase (losse stukken)

### srf
- [x] [middel] stap 8 — c-Fos/c-Jun (AP-1) zweven net boven de TGA(C/G)TCA-plek in het kader; gat met het DNA → het dimeer met beide eiwitten op de geel omkaderde DNA-plek zetten
- [x] [middel] stap 9 — de tekst noemt een fosfatase (label "defosforylering (fosfatase)"), maar er is geen fosfatase; ERK zweeft los linksboven → een fosfatase tekenen dat op de Elk-1-staart zit waar de P's verdwijnen

### polymerasen
- [x] [middel] stap 2 — de 47S-voorloper en de geknipte 18S/5,8S/28S zweven als losse streepjes onder Pol I, zonder verbinding met het enzym of met rDNA → het 47S-RNA uit de uitgang van Pol I laten komen (Pol I op een stukje rDNA) en daaronder het knippen in drie stukken tonen
- [x] [middel] stap 5 — de transcriptiefactoren (TFIIIA, TFIIIB, TFIIIC; bij type 3 Oct-1, SNAPc, TFIIIB) hangen als pilletjes boven het DNA en raken hun box (A, IE, C, B, DSE, PSE, TATA) niet → elke factor met de onderkant op zijn eigen box laten zitten, TFIIIB tegen Pol III

### telomeren
- [x] [middel] stap 11 — TRF2 hangt onder de T-lus/D-lus en raakt het DNA niet; de G-quadruplex zweeft los rechts zonder verbinding met de staart → TRF2 op het dubbelstrengige DNA aan de voet van de lus zetten; de G-quadruplex als vouwvorm aan het 3'-uiteinde tekenen of weglaten
- [x] [middel] stap 9 — "CST·Pol α-primase" zweeft vervaagd onder de strengen en raakt het DNA niet, terwijl de tekst zegt dat het de tweede streng aanvult met een startstukje → het complex op het 5'-einde van de C-streng zetten, bij het oranje startstukje

### lnp
- [x] [middel] stap 5 — "slechts een klein deel van het mRNA raakt eruit": er komt geen mRNA uit het blaasje; enkel een opening en een stippellijn naar de ribosomen → één mRNA-draadje door de opening laten komen dat doorloopt tot op de ribosomen op het ruwe ER
- [x] [laag] stap 4 — "de cel pompt zuur in het blaasje": geen pomp of H⁺ te zien → een protonpomp (V-ATPase) in de wand van het blaasje met H⁺ die naar binnen gaan

### gen
- [x] [middel] stap 6 — "RNA wordt geknipt en krijgt een staart van A's" maar er is geen RNA en geen A-staart in beeld, enkel DNA → RNA-draad met knip en poly(A)-staart onder het DNA tekenen

### noncanon
- [x] [middel] stap 5 — G-quadruplex zweeft los naast het telomeer, niet vast aan de 3'-overhang; "enzymen vouwen ze open" maar geen enzym → quadruplex als uiteinde van de enkelstrengige overhang + helicase ertegen

### herstel
- [x] [middel] stap 2–5 — de tekst noemt eiwitten/enzymen die knippen en vervangen, maar het beeld toont enkel de tabel met DNA-ladders, geen enzym op de schade → per gemarkeerde rij een klein enzym op de beschadigde plek (MMR: MutS op de mismatch; BER: glycosylase op de U; NER: knip aan beide kanten van de bult; DSB: Ku op de uiteinden)

### rnastructuur
- [x] [middel] stap 4 — Tat hangt aan een stokje boven de bulge i.p.v. erop te binden → Tat op de bulge en de grote groef van de stam leggen

### bplasmide
- [x] [middel] stap 3 — β-lactamase zweeft los en de ampicillinemoleculen zweven er los naast; het enzym raakt er geen; er is geen geopende ring te zien → één ampicilline in β-lactamase, met daarnaast een geopende (gebroken) ring als product

### sortering
- [x] [middel] stap 1 — de eiwitketen ligt los onder het ribosoom, niet aan de uitgang (geldt voor stap 1–7) → de keten met zijn C-kant uit het ribosoom laten komen (groeiende keten), N-kant vooraan

### ptm
- [x] [middel] stap 8 — prolyl-4-hydroxylase is enkel een tekstkader en raakt geen proline; de Gly-Pro-Hyp-keten zweeft los boven de triple helix → het enzym als vorm op één Pro tekenen (met Fe²⁺ en vitamine C erin) dat er Hyp van maakt; de keten laten aansluiten op een streng van de triple helix

### remodeler
- [x] [laag] stap 2 — ATP/ADP-stapels zweven boven de remodeler zonder contact → één ATP in de remodeler, ADP eruit
- [x] [laag] stap 4 — "tilt het nucleosoom eraf" maar het verwijderde nucleosoom verdwijnt boven uit beeld (afgesneden aan rand) → losgemaakte histonen zichtbaar in de remodeler/chaperonne houden

### aars
- [x] [laag] stap 2 — PPi zweeft ver weg rechtsboven, ATP is nergens te zien → ATP in het actief centrum, PPi net eruit
- [x] [laag] stap 7 — tekst "dubbele zeef → zeer lage foutfrequentie" loopt tegen de rechterrand en wordt afgesneden → inkorten of verplaatsen

### resistentie
- [x] [laag] stap 3 — β-lactamase "knipt" maar raakt het geknipte antibioticum niet → helften tegen het enzym
- [x] [laag] stap 5 — label "effluxpomp" valt over "dunne celwand" → label verplaatsen

### dsb
- [x] [laag] stap 4 — "rafelige uiteinden worden bijgeknipt": het knipenzym ontbreekt, de stukjes hangen los in het gat → nuclease (Artemis) tegen een uiteinde tekenen
- [x] [laag] stap 5 — XRCC4–LigIV hangt boven de letters, niet op de ruggengraat van de naad → ligase op de breuklijn leggen

### bcel
- [x] [laag] stap 3 — label "ter" wordt bedekt door de knop "Replicatie van het chromosoom" → knop verschuiven
- [x] [laag] stap 5 — de knop "mRNA & 70S-ribosoom" ligt precies over de gekoppelde mRNA+ribosomen → knop verschuiven

### lysosoom
- [x] [laag] stap 4 — label "endosoom" afgesneden door de onderrand → hoger
- [x] [laag] stap 6 — de uitgescheiden enzymen buiten de cel zijn door de rechterrand afgesneden → binnen het kader houden

### integratie
- [x] [laag] stap 3 — de weggeknipte "GT"-dinucleotiden zweven ver onder het intasoom, zonder verband met de DNA-uiteinden → de twee GT's zichtbaar van de LTR-uiteinden in het intasoom laten loskomen
- [x] [laag] stap 6 — LEDGF/p75 wordt genoemd maar niet getekend → een klein LEDGF-eiwit op het chromatine naast het provirus, of de vermelding weglaten

### autofagie
- [x] [laag] stap 6 — mTORC1 staat als los vakje, niet op het lysosoom → sensor op het lysosoommembraan tekenen

### btrp
- [x] [laag] stap 1 — Trp-zeshoeken zweven boven de genen zonder enzym dat ze maakt → kleine enzymvorm met Trp eraan

### nucleotide
- [x] [laag] stap 10 — "nucleotiden paren via hun basen" maar er staat één los nucleotide → tweede nucleotide met paringsstreepjes tegenover de base

### ribosoomremmers
- [x] [laag] stap 5 — EF-Tu (met kirromycine) raakt het tRNA in de A-plaats niet duidelijk; label "geen dissociatie" valt over het tRNA → EF-Tu om het tRNA-uiteinde leggen, label verplaatsen

### adeno
- [ ] [laag] stap 3 — (overgedragen 30-11 aan sessie "Procesvoorstelling beoordeling", die adeno.js bewerkt en dit meeneemt) het virus hangt klein boven de CAR-receptoren; enkel het puntje van één vezel komt tot bij CAR → de knop van de onderste vezel duidelijk op de kop van CAR laten rusten

### lokalisatie
- [x] [laag] stap 5 — "het eiwit laat het label los": ZBP1 is gewoon verdwenen → ZBP1 los naast het mRNA tonen, weg van de zipcode

### chromosoom
- [x] [laag] stap 6 — shelterin-eiwitten hangen net boven de TTAGGG-blokken met een smal gat → op de blokken laten rusten

### transcriptie
- [x] [laag] stap 3 — het label "CTD (YSPTSPS)×52" wordt onderaan door de rand van het kader afgesneden → label hoger of naast de CTD zetten

### perox
- [x] [laag] stap 4 — de drager met het eiwit staat al binnen, nergens bij de aanmeerplaats; het label "import in gevouwen toestand" wordt deels door het membraan bedekt → PEX5 + eiwit door de aanmeerplaats laten gaan; label buiten de cirkel zetten

### dubbellaag
- [x] [laag] stap 2 — een paars eiwit wordt rechts door de rand van het kader afgesneden (ook stap 4 en 5) → eiwit volledig in beeld of weglaten in de ingezoomde stappen

### lussen
- [~] [laag] stap 3 — het kader "Cryo-EM-structuur" is leeg in het vel (ook stap 5); mogelijk alleen een probleem bij het vastleggen van het beeld → nakijken of het 3D-model in de app wel laadt

### basenparing
- [x] [laag] stap 6 — onderaan de stapel overlappen de basenparen (A–T over G–C), wat rommelig oogt → gelijke tussenafstand en draaiing aanhouden tot onderaan
- [x] Eindcontrole ronde "niets mag zweven" (30-11): alle 828 stappen van de 2D-animaties opnieuw geladen, 0 consolefouten; 57 animaties zichtbaar aangepast. Open: adeno stap 3 (overgedragen aan de sessie die adeno.js bewerkt); signaal/cel/kern zijn overzichtsscènes met één eindbeeld — beslist 30-11: zo laten.
