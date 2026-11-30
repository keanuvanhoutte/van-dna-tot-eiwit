import { C, BASE, COMP, L, T2, svgOpen, txt, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { NEW, RPA, seg, pth, endl, prot, tag, rpaRow } from './_draw.js';
import { with3d } from './_mix3d.js';

/*
 * NER (nucleotide-excisieherstel) van een UV-thyminedimeer, op één groot doek (1600 × 900).
 * Bovenste streng 5'→3' van links naar rechts; het dimeer zit op posities D, D+1 van de bovenste streng.
 * Elke fase loopt van 0 → 1 binnen haar eigen stap en blijft daarna 1, zodat het eindbeeld van stap i = beginbeeld van stap i+1.
 */
const SEQ = 'GACTCGATCCGTTACGGATCCTAG';           // posities 11 en 12 = TT
const N = SEQ.length, BP = 54, X0 = (1600 - N * BP) / 2, Y = 470, GAP = 100, D = 11;
const E0 = D - 9, E1 = D + 4;                       // uitgeknipt stuk (ingekort getekend: 14 i.p.v. 24–32 nt); XPF knipt ver aan de 5'-kant (~20 nt), XPG dichtbij aan de 3'-kant (~5 nt) (Huang et al., PNAS 1992)
const OC = (E0 + E1) / 2;                           // midden van de open bel: rond het stuk dat eruit gaat (asymmetrisch rond het dimeer)
const xi = i => X0 + BP / 2 + i * BP;
const bell = (i, c, w) => clamp(1 - Math.abs(i - c) / w) ** .7;
const XPA_C = '#ffc247';
const SPOT = '#5fd3e6', OPEN = C.prot, CUT = '#e0708f', POL = C.prot2, LIG = '#3fb58f';

const scene = {
  id: 'ner',
  title: { nl: 'Grote UV-schade: een stuk streng wordt vervangen', en: 'Bulky UV damage: a piece of strand is replaced' },
  scale: '≈ 10 nm',
  time: { nl: 'één letsel, stap voor stap (vertraagd)', en: 'one lesion, step by step (slowed down)' },
  org: { nl: 'mens', en: 'human' },
  legend: [[C.dna, { nl: 'streng met de schade', en: 'strand with the damage' }], [C.dna2, { nl: 'andere streng (voorbeeld)', en: 'other strand (template)' }], [NEW, { nl: 'nieuw DNA', en: 'new DNA' }],
    [C.danger, { nl: 'UV-schade (TT-dimeer)', en: 'UV damage (TT dimer)' }], [SPOT, { nl: 'herkenner (XPC–RAD23B)', en: 'spotter (XPC–RAD23B)' }], [OPEN, { nl: 'opener (TFIIH)', en: 'opener (TFIIH)' }],
    [RPA, { nl: 'beschermers (RPA)', en: 'protectors (RPA)' }], [CUT, { nl: 'scharen (ERCC1–XPF, XPG)', en: 'scissors (ERCC1–XPF, XPG)' }], [POL, { nl: 'polymerase (Pol δ/ε/κ)', en: 'polymerase (Pol δ/ε/κ)' }], [LIG, 'ligase'], [XPA_C, { nl: 'helper (XPA, 3D)', en: 'helper (XPA, 3D)' }]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">Nucleotide-excisieherstel (NER) knipt een stuk enkelstrengig DNA met een groot letsel weg en maakt het opnieuw. In genen die net afgeschreven worden, merkt het RNA-polymerase de schade op (TC-NER); elders doet een herkenningseiwit dat (GG-NER, hier getoond).</p>',
    en: '<p style="font-size:13px;color:#93a0bb">Nucleotide excision repair (NER) cuts out a piece of single-stranded DNA carrying a bulky lesion and makes it again. In genes being transcribed, RNA polymerase notices the damage (TC-NER); elsewhere a recognition protein does so (GG-NER, shown here).</p>' },
  simplified: {
    nl: 'Schematisch en niet op schaal: DNA als ladder zonder draaiing, eiwitten als ovalen. Het uitgeknipte stuk is in werkelijkheid 24–32 nucleotiden en is hier ingekort tot 14 getekend. Getoond is de globale route (GG-NER); bij TC-NER herkent een vastgelopen RNA-polymerase II het letsel. Echte NER-complexen bestaan uit meer eiwitten (o.a. XPA, dat alleen in de 3D-stappen te zien is). De 3D-stappen tonen PDB 6RO4 (de kern van TFIIH met XPA op DNA, cryo-EM; Kokic et al., Nat Commun 2019) als cartoon (linten en spiralen; zijketens niet getekend); het DNA daarin is een proefstuk zonder schade, en van het open deel is maar één streng te zien.',
    en: 'Schematic and not to scale: DNA as a ladder without twist, proteins as ovals. The excised piece is really 24–32 nucleotides and is drawn shortened to 14 here. Shown is the global route (GG-NER); in TC-NER a stalled RNA polymerase II detects the lesion. Real NER complexes contain more proteins (e.g. XPA, which is only visible in the 3D steps). The 3D steps show PDB 6RO4 (the core of TFIIH with XPA on DNA, cryo-EM; Kokic et al., Nat Commun 2019) as a cartoon (ribbons and spirals; side chains not drawn); its DNA is a test piece without damage, and only one strand of the open part is visible.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: C.dna, t: { nl: 'streng met de schade', en: 'strand with the damage' }, m: ['DNA', 'dubbel DNA', 'double-stranded DNA'], d: { nl: 'De bovenste DNA-streng (blauw): hierin zit de schade. De letters A, T, G en C staan in paren tegenover de andere streng.', en: 'The upper DNA strand (blue): this is where the damage is. The letters A, T, G and C face the other strand in pairs.' },
      p: { nl: 'Beschadigde streng (5′→3′ van links naar rechts) met een cyclobutaanpyrimidinedimeer (TT).', en: 'Damaged strand (5′→3′ from left to right) carrying a cyclobutane pyrimidine dimer (TT).' } },
    { c: C.dna2, t: { nl: 'andere streng (voorbeeld)', en: 'other strand (template)' }, m: ['losse streng', 'single strand'], d: { nl: 'De onderste streng (lichtblauw) blijft heel. Ze dient als voorbeeld om het gat weer met de juiste letters te vullen.', en: 'The lower strand (light blue) stays intact. It serves as the guide for filling the gap with the right letters again.' },
      p: { nl: 'Onbeschadigde complementaire streng; matrijs voor de herstelsynthese.', en: 'Undamaged complementary strand; template for repair synthesis.' } },
    { c: C.danger, t: { nl: 'UV-schade', en: 'UV damage' }, d: { nl: 'UV-licht maakt twee T’s naast elkaar aan elkaar vast (rode streep). Daardoor krijgt het DNA een bult.', en: 'UV light fastens two neighbouring T’s to each other (red bar). This gives the DNA a bump.' },
      p: { nl: 'Thyminedimeer (cyclobutaanpyrimidinedimeer), een helixvervormend letsel dat de basenparing verstoort.', en: 'Thymine dimer (cyclobutane pyrimidine dimer), a helix-distorting lesion that disrupts base pairing.' } },
    { c: SPOT, t: { nl: 'herkenner', en: 'spotter' }, d: { nl: 'Een eiwit dat voelt dat het DNA vervormd is, en een ploeg helpers oproept.', en: 'A protein that feels the DNA is bent out of shape and calls in a team of helpers.' },
      p: { nl: 'XPC–RAD23B, de schadesensor van globaal-genomisch NER (GG-NER); bindt tegenover het letsel.', en: 'XPC–RAD23B, the damage sensor of global genome NER (GG-NER); binds opposite the lesion.' } },
    { c: OPEN, t: 'opener', d: { nl: 'Een groot eiwitcomplex dat de twee strengen rond de schade uit elkaar duwt.', en: 'A large protein complex that pushes the two strands apart around the damage.' },
      p: { nl: 'TFIIH opent het DNA rond het letsel (o.a. via XPB); XPD helpt het letsel te verifiëren.', en: 'TFIIH opens the DNA around the lesion (via XPB, among others); XPD helps verify the lesion.' } },
    { c: XPA_C, t: 'helper', d: { nl: 'Een kleine helper (geel, enkel in het 3D-beeld) die zit waar het dubbele DNA in één streng overgaat.', en: 'A small helper (yellow, only in the 3D view) that sits where the double DNA becomes a single strand.' },
      p: { nl: 'XPA, gebonden op de splitsing tussen duplex en enkelstrengig DNA; helpt het preïncisiecomplex samen te stellen.', en: 'XPA, bound at the junction between duplex and single-stranded DNA; helps assemble the pre-incision complex.' } },
    { c: RPA, t: { nl: 'beschermers', en: 'protectors' }, d: { nl: 'Kleine eiwitten die de gave, losse streng bedekken zodat ze niet beschadigd raakt.', en: 'Small proteins that cover the intact single strand so it does not get damaged.' },
      p: { nl: 'RPA bindt de onbeschadigde streng in de open bel en helpt de nucleasen juist te plaatsen.', en: 'RPA binds the undamaged strand in the open bubble and helps position the nucleases.' } },
    { c: CUT, t: 'ERCC1–XPF', d: { nl: 'De linkse schaar: knipt de streng een eind vóór de schade.', en: 'The left pair of scissors: cuts the strand some way before the damage.' },
      p: { nl: 'Structuurspecifieke endonuclease die 5′ van het letsel incideert (≈ 20 nt ervan).', en: 'Structure-specific endonuclease that incises 5′ of the lesion (≈ 20 nt away).' } },
    { c: CUT, t: 'XPG', d: { nl: 'De rechtse schaar: knipt de streng vlak na de schade.', en: 'The right pair of scissors: cuts the strand just after the damage.' },
      p: { nl: 'Endonuclease die 3′ van het letsel incideert (≈ 5 nt ervan).', en: 'Endonuclease that incises 3′ of the lesion (≈ 5 nt away).' } },
    { c: C.dna, t: { nl: '± 30 letters', en: '≈ 30 letters' }, m: ['(hier ingekort)', '(drawn shorter)'], d: { nl: 'Het weggeknipte stukje met de schade erin. In het echt is het ongeveer 30 letters lang; hier korter getekend.', en: 'The cut-out piece with the damage in it. In reality it is about 30 letters long; drawn shorter here.' },
      p: { nl: 'Uitgesneden oligonucleotide van 24–32 nt met het letsel.', en: 'Excised oligonucleotide of 24–32 nt carrying the lesion.' } },
    { c: POL, t: 'polymerase', d: { nl: 'Het enzym dat het gat opnieuw vult, met de andere streng als voorbeeld.', en: 'The enzyme that fills the gap again, using the other strand as a guide.' },
      p: { nl: 'Herstelsynthese door Pol δ, Pol ε of Pol κ, met PCNA en RFC.', en: 'Repair synthesis by Pol δ, Pol ε or Pol κ, with PCNA and RFC.' } },
    { c: LIG, t: 'ligase', d: { nl: 'Plakt het laatste stukje vast, zodat de streng weer één geheel is.', en: 'Seals the last bit, so the strand is one piece again.' },
      p: { nl: 'DNA-ligase (ligase I of ligase IIIα–XRCC1) sluit de laatste nick.', en: 'DNA ligase (ligase I or ligase IIIα–XRCC1) seals the final nick.' } },
    { c: NEW, t: { nl: 'nieuw DNA', en: 'new DNA' }, m: ['✓ hersteld: zelfde letters, geen bult', '✓ repaired: same letters, no bump'], d: { nl: 'Het turquoise stuk is nieuw gemaakt: dezelfde letters als vroeger, maar zonder bult.', en: 'The turquoise piece is newly made: the same letters as before, but without the bump.' },
      p: { nl: 'Gerepareerde patch, sequentie hersteld volgens de matrijs.', en: 'Repaired patch, sequence restored from the template.' } },
  ],
  steps: [
    { dur: 7000, cam: FULL, title: { nl: 'UV-licht koppelt twee letters aan elkaar', en: 'UV light links two letters together' },
      text: { nl: 'UV-licht kan twee T’s naast elkaar aan elkaar vastmaken. Daardoor krijgt het DNA een bult.', en: 'UV light can fasten two neighbouring Ts to each other. This gives the DNA a bump.' } },
    { dur: 7000, cam: FULL, title: { nl: 'Een herkenner voelt de bult', en: 'A spotter feels the bump' },
      text: { nl: 'Een herkenningseiwit merkt dat het DNA vervormd is. Het roept een ploeg helpers op.', en: 'A recognition protein notices that the DNA is bent out of shape. It calls in a team of helpers.' } },
    { dur: 8000, cam: FULL, title: { nl: 'Het DNA gaat open rond de schade', en: 'The DNA opens around the damage' },
      text: { nl: 'Een opener duwt de twee strengen uit elkaar. Beschermers bedekken de gave streng.', en: 'An opener pushes the two strands apart. Protectors cover the intact strand.' } },
    { dur: 8000, cam: FULL, title: { nl: 'Knippen aan beide kanten', en: 'Cutting on both sides' },
      text: { nl: 'Twee scharen knippen links en rechts van de schade in dezelfde streng.', en: 'Two pairs of scissors cut the same strand to the left and right of the damage.' } },
    { dur: 7000, cam: FULL, title: { nl: 'Het stuk met de schade gaat eruit', en: 'The piece with the damage comes out' },
      text: { nl: 'Een stukje van ongeveer 30 letters komt vrij, met de gekoppelde T’s erin. Er blijft een gat in één streng.', en: 'A piece of about 30 letters is released, with the linked Ts in it. A gap is left in one strand.' } },
    { dur: 8000, cam: FULL, title: { nl: 'Het gat wordt opnieuw gevuld', en: 'The gap is filled in again' },
      text: { nl: 'Een polymerase vult het gat, met de andere streng als voorbeeld. Een ligase plakt het laatste stukje vast.', en: 'A polymerase fills the gap, using the other strand as a guide. A ligase seals the last bit.' } },
    { dur: 8000, cam: FULL, title: { nl: 'Hersteld: dezelfde letters, zonder bult', en: 'Repaired: the same letters, no bump' },
      text: { nl: 'Het DNA is weer recht en heeft dezelfde letters. Werkt dit herstel niet, dan geeft zonlicht veel vaker huidkanker.', en: 'The DNA is straight again and has the same letters. If this repair fails, sunlight causes skin cancer far more often.' } },
  ],
  svg() {
    const btn = (id, node, x, w, label, col) => `<g data-node="${node}" data-nolabel data-color="${col}" id="${id}"><rect x="${x}" y="40" width="${w}" height="54" rx="27" fill="rgba(13,20,38,.75)" stroke="${col}" stroke-width="2"/>${txt(x + w / 2, 75, label, C.text, 22)}</g>`;
    return svgOpen() + `
    <g data-node="dnahelix" data-nolabel data-color="${C.dna}"><g id="nr-dna"></g></g>
    <g data-node="ssdna" data-color="${RPA}" data-label="${T2('Losse streng, beschermd', 'Single strand, protected')}"><g id="nr-rpa"></g><circle id="nr-rpaa" data-anchor="ssdna" data-pos="below" cx="-99" cy="-99" r="1" fill="none"/></g>
    <g id="nr-fx"></g>
    ${btn('nr-up', 'herstel', 40, 330, T2('↑ overzicht herstel', '↑ repair overview'), C.ok)}
    ${btn('nr-ber', 'ber', 400, 330, T2('← één letter (BER)', '← one letter (BER)'), '#7fdc6a')}
    ${btn('nr-dsb', 'dsb', 1180, 380, T2('breuk in het DNA →', 'break in the DNA →'), '#ff8a3d')}
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    return {
      update(t, s) {
        const { step, p } = s;
        const ph = (i, a, b) => step > i ? 1 : step < i ? 0 : ease(sub(p, a, b));
        const kUV = ph(0, .15, .55), kSpot = ph(1, .1, .45), kOpen = ph(2, .1, .5), kRpa = ph(2, .5, .8), kCut = ph(3, .15, .55),
          kOut = ph(4, .1, .6), kFill = ph(5, .12, .75), kLig = ph(5, .78, .92), kDone = ph(6, .15, .5);
        const bump = 26 * kUV * (1 - kOut);
        const opn = 30 * kOpen * (1 - ph(5, .7, .95));
        const removed = i => i >= E0 && i <= E1 && kOut > .02 && (i - E0 + .5) / (E1 - E0 + 1) >= kFill;
        const refilled = i => i >= E0 && i <= E1 && kFill > 0 && !removed(i);
        const upTop = i => bump * bell(i, D + .5, 4) + opn * bell(i, OC, 9);
        const downBot = i => -bump * bell(i, D + .5, 4) * .6 + opn * bell(i, OC, 9);
        let dna = '', fx = '', rp = '';
        // ruggengraten + basen
        const top = [], bot = [];
        let seg0 = [];
        const flush = (arr, col) => { if (arr.length > 1) top.push(pth(arr, col, 8)); };
        let curCol = null;
        for (let i = 0; i < N; i++) {
          const x = xi(i), yt = Y - GAP / 2 - upTop(i), yb = Y + GAP / 2 + downBot(i);
          const col = removed(i) ? null : refilled(i) ? NEW : C.dna;
          if (col !== curCol) { if (seg0.length) { if (col) seg0.push([x - BP / 2, yt]); flush(seg0, curCol); } seg0 = col ? [[x - BP / 2, yt]] : []; curCol = col; }
          if (col) seg0.push([x, yt]);
          if (i === N - 1 && col) seg0.push([x + BP / 2, yt]);
          bot.push([x, yb]); if (i === 0) bot.unshift([x - BP / 2, yb]); if (i === N - 1) bot.push([x + BP / 2, yb]);
          const b = SEQ[i], m = COMP[b], sep = opn * bell(i, OC, 9) > 8;
          if (!removed(i)) {
            dna += seg(x, yt, x, sep ? yt + 22 : (yt + yb) / 2 - 2, BASE[b], 7);
            dna += txt(x, yt - 16, b, BASE[b], 26, 'middle', 700, 'JetBrains Mono');
          }
          dna += seg(x, sep ? yb - 22 : (yt + yb) / 2 + 2, x, yb, BASE[m], 7);
          dna += txt(x, yb + 38, m, BASE[m], 26, 'middle', 700, 'JetBrains Mono');
        }
        flush(seg0, curCol);
        dna = pth(bot, C.dna2, 8) + top.join('') + dna;
        dna += endl(X0 - 28, Y - GAP / 2 + 7, "5′", C.dna, 24) + endl(X0 + N * BP + 28, Y - GAP / 2 + 7, "3′", C.dna, 24) + endl(X0 - 28, Y + GAP / 2 + 7, "3′", C.dna2, 24) + endl(X0 + N * BP + 28, Y + GAP / 2 + 7, "5′", C.dna2, 24);
        // het dimeer: rode kader + koppelstreep (op de streng, of mee met het uitgeknipte stuk)
        const xd = (xi(D) + xi(D + 1)) / 2, yd = Y - GAP / 2 - upTop(D);
        if (kOut < .02) {
          fx += `<g opacity="${f1(.25 + .75 * kUV)}"><rect x="${f1(xi(D) - 24)}" y="${f1(yd - 46)}" width="${BP + 48}" height="${70}" rx="14" fill="none" stroke="${C.danger}" stroke-width="4"/>` +
            seg(xi(D) + 6, yd + 14, xi(D + 1) - 6, yd + 14, C.danger, 6, kUV) + `</g>`;
          fx += tag(xd, yd - 62, T2('UV-schade', 'UV damage'), C.danger, 24, 'middle', kUV * (1 - kOpen));
        }
        // uitgeknipt stuk dat wegzweeft
        if (kOut > .02) {
          const dy = -lerp(0, 190, kOut), op = 1 - ph(5, 0, .3);
          if (op > .01) {
            let fr = pth([[xi(E0) - BP / 2, Y - GAP / 2 - 36 + dy], [xi(E1) + BP / 2, Y - GAP / 2 - 36 + dy]], C.dna, 8);
            for (let i = E0; i <= E1; i++) fr += seg(xi(i), Y - GAP / 2 - 36 + dy, xi(i), Y - GAP / 2 - 8 + dy, BASE[SEQ[i]], 7) + txt(xi(i), Y - GAP / 2 - 52 + dy, SEQ[i], BASE[SEQ[i]], 24, 'middle', 700, 'JetBrains Mono');
            fr += `<rect x="${f1(xi(D) - 22)}" y="${f1(Y - GAP / 2 - 80 + dy)}" width="${BP + 44}" height="80" rx="14" fill="none" stroke="${C.danger}" stroke-width="4"/>`;
            fx += `<g opacity="${f1(op)}">${fr}${txt(xi(E1) + 60, Y - GAP / 2 - 28 + dy, T2('± 30 letters', '≈ 30 letters'), C.text, 24, 'start', 700)}${txt(xi(E1) + 60, Y - GAP / 2 + 2 + dy, T2('(hier ingekort)', '(drawn shorter)'), C.muted, 22, 'start', 500)}</g>`;
          }
        }
        // eiwitten (enkel het label in de figuur; namen staan in de legende / uitleg)
        const spotOp = kSpot * (1 - ph(2, .5, .8));
        // alle eiwitten raken de streng die ze bewerken (XPC tegenover de schade, TFIIH op de bel, XPF/XPG op de randen, Pol/ligase in het gat)
        fx += prot(xd, Y + GAP / 2 + 64 + 60 * (1 - kSpot), 120, 40, SPOT, T2('herkenner', 'spotter'), 24, spotOp);
        const ytAt = u => Y - GAP / 2 - bump * bell(u, D + .5, 4) - opn * bell(u, OC, 9);   // hoogte van de bovenste streng op (fractionele) positie u
        const xFork = E1 + 1.5;   // rechtse vork: hier gaat de open bel over in dubbel DNA
        /* de opener klemt de vork: beide strengen lopen erin (op de grens tussen open en dicht DNA) */
        fx += prot(xi(xFork), Y + 2, 62, 74, OPEN, T2('opener', 'opener'), 24, kOpen * (1 - ph(3, .55, .85)));
        const cutOp = kCut * (1 - ph(4, 0, .35));
        /* beide scharen liggen OP de streng, precies op hun knipplaats; het schaartje zit onderaan in het enzym */
        const c0 = E0 - .5, c1 = E1 + .5;
        fx += prot(xi(c0), ytAt(c0) - 50, 74, 50, CUT, 'ERCC1–XPF', 22, cutOp) + prot(xi(c1), ytAt(c1) - 50, 58, 50, CUT, 'XPG', 22, cutOp);
        if (cutOp > .01) fx += `<g opacity="${f1(cutOp)}">${txt(xi(c0), ytAt(c0) - 2, '✂', '#fff', 26)}${txt(xi(c1), ytAt(c1) - 2, '✂', '#fff', 26)}</g>`;
        /* polymerase zit in het gat, op het groeiende uiteinde, en reikt tot de andere streng (de matrijs) */
        const pu = lerp(E0, E1, kFill), px = xi(pu);
        fx += prot(px, ytAt(pu) + 22, 78, 46, POL, 'polymerase', 22, ph(5, 0, .12) * (1 - ph(5, .8, .9)));
        /* ligase op de laatste naad (tussen nieuw en oud DNA) */
        fx += prot(xi(c1), ytAt(c1), 58, 32, LIG, 'ligase', 22, kLig * (1 - ph(6, 0, .3)));
        // beschermers op de onderste streng
        const rpaOp = kRpa * (1 - ph(5, .7, .95));
        rp = rpaRow(xi(E0) - BP / 2, xi(E1) + BP / 2, Y + GAP / 2 + downBot(D) + 92, rpaOp, 76, 20);
        fx += tag(xi(E1) + BP / 2 + 30, Y + GAP / 2 + 100, T2('beschermers', 'protectors'), RPA, 22, 'start', rpaOp);
        // eindbeeld: hersteld
        if (kDone > .01) fx += `<g opacity="${f1(kDone)}"><rect x="${f1(xi(E0) - BP / 2 - 8)}" y="${Y - GAP / 2 - 52}" width="${f1((E1 - E0 + 1) * BP + 16)}" height="${GAP + 112}" rx="18" fill="none" stroke="${C.ok}" stroke-width="4"/>${txt(800, Y + GAP / 2 + 120, T2('✓ hersteld: zelfde letters, geen bult', '✓ repaired: same letters, no bump'), C.ok, 30, 'middle', 700)}</g>`;
        $('nr-dna').innerHTML = dna; $('nr-fx').innerHTML = fx; $('nr-rpa').innerHTML = rp;
        const a = $('nr-rpaa');
        if (rpaOp > .5) { a.setAttribute('cx', f1(xi(D))); a.setAttribute('cy', f1(Y + GAP / 2 + downBot(D) + 118)); } else { a.setAttribute('cx', -99); a.setAttribute('cy', -99); }
      },
    };
  },
};

/* 3D-stappen na stap 2: PDB 6RO4, kern van TFIIH met XPA op DNA (cryo-EM 3,5 Å; Kokic et al., Nat Commun 2019).
 * Lokale kopie data/pdb/6RO4.cif is ingekort tot de ruggengraat (tools/pdb-ruggengraat.py), getekend als cartoon (kit3d.CARTOON).
 * Ketens (nagekeken in het mmCIF 05-11-2026): A = XPB · B = XPD · C = p52 · D = p44 · E = p34 · F = p8 (samen kern-TFIIH) · G = XPA
 *   · DNA: J (17–35) paart met K (15–30) tot dubbel DNA; K31–42 is enkelstrengig en loopt door XPD (contacten ≤ 3,5 Å met keten B),
 *     XPA (keten G) raakt K27–32, precies op de splitsing. Geen schade in het proef-DNA. */
const sp = (sel, color, radius = 2.2) => ({ sel, style: { sphere: { color, radius } } });
const CORE = ['A', 'B', 'C', 'D', 'E', 'F'];
const dnaN = r => [sp({ chain: 'K' }, C.dna, r), sp({ chain: 'J' }, C.dna2, r)];

export default with3d(scene, {
  models: { tfiih: { pdb: '6RO4', rotate: [['y', 180]] } },   // DNA (z ≈ 145 Å) naar voren, vóór het eiwit (z ≈ 170 Å)
  after: {
    2: [
      { dur: 9000, model: 'tfiih', spin: .01, zoom: {},
        title: { nl: 'Echt beeld: de opener op open DNA', en: 'Real image: the opener on opened DNA' },
        text: { nl: 'Zo ziet de opener eruit in een echte meting, vastgeklemd op DNA dat al open is.', en: 'This is what the opener looks like in a real measurement, clamped onto DNA that is already open.' },
        show: [sp({ chain: CORE }, OPEN, 1.8), sp({ chain: 'G' }, XPA_C, 1.3), ...dnaN(3.4),
          { ...sp({ chain: 'D' }, OPEN, 1.8), label: { nl: 'opener', en: 'opener' } },
          { ...sp({ chain: 'J', resi: 35 }, C.dna2, 3.4), label: 'DNA' }] },
      { dur: 9000, model: 'tfiih', spin: .008, zoom: { chain: ['J', 'K', 'G'] },
        title: { nl: 'Eén streng loopt apart door de opener', en: 'One strand runs separately through the opener' },
        text: { nl: 'Waar het DNA splitst, zit een kleine helper; de losse streng loopt verder door de opener.', en: 'Where the DNA splits, a small helper sits; the loose strand runs on through the opener.' },
        show: [sp({ chain: ['A', 'C', 'D', 'E', 'F'] }, '#33415c', .55), sp({ chain: 'B' }, OPEN, .9), sp({ chain: 'G' }, XPA_C, 2.4), ...dnaN(3),
          { ...sp({ chain: 'J', resi: 27 }, C.dna2, 3), label: { nl: 'dubbel DNA', en: 'double-stranded DNA' } },
          { ...sp({ chain: 'K', resi: 38 }, C.dna, 3), label: { nl: 'losse streng', en: 'single strand' } },
          { ...sp({ chain: 'G', resi: 175 }, XPA_C, 2.4), label: { nl: 'helper', en: 'helper' } }] },
    ],
  },
});
