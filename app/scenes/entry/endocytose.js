import { C, L, T2, svgOpen, pill, txt, cam, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { blaasje, membraanPts, ptsLijn, ribosoomKlein, eiwit, vATPase, bioDefs } from '../../bio.js';
import { capsid, viralGenome, knopPts, ptsPad, blaasjeOpen, triskelion, lnpParticle, car, microtubule, kinesineGreep, opRail, capsidHoek, PINK, FIBRE, LIP } from './_bits.js';
import { btn } from '../prot/_fate.js';

/* Hoofdstuk 3: van klathrine-put tot endosomale ontsnapping (of afbraak in het lysosoom). */
const MEM = 170, PX = 520;
/* rail van de laatste stap: het capside hangt er met een dyneïne ónder, dus de rail ligt schuin erboven. */
const RAIL8 = { x0: 680, y0: 455, x1: 380, y1: 594, w: 14 };
const KR = 120;                // straal van de klathrinekuil / het nieuwe blaasje (virus + LNP passen erin)
const EE = [650, 440, 108];    // vroeg endosoom
const LE = [900, 605, 126];    // laat endosoom
const LY = [1270, 745, 132];   // lysosoom
const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });
const pHcol = v => v > 6.2 ? '#7fdc6a' : v > 5.8 ? '#ffc247' : v > 5 ? '#ff9d5c' : '#ff6b6b';

export default {
  id: 'endocytose',
  title: { nl: 'Endocytose & endosomale ontsnapping', en: 'Endocytosis & endosomal escape' },
  scale: { nl: '≈ 100 nm (blaasje) – 1 µm (endosoom)', en: '≈ 100 nm (vesicle) – 1 µm (endosome)' },
  time: { nl: 'blaasje in ~1 min, rijping in ~10–30 min', en: 'vesicle in ~1 min, maturation in ~10–30 min' },
  org: { nl: 'menselijke cel', en: 'human cell' },
  legend: [['#8fa8ff', { nl: 'klathrine', en: 'clathrin' }], [C.prot, { nl: 'dynamine', en: 'dynamin' }], ['#5fd3e6', { nl: 'v-ATPase (protonpomp)', en: 'v-ATPase (proton pump)' }],
    [C.mem, { nl: 'membraan / endosoom', en: 'membrane / endosome' }], [PINK, { nl: 'adenovirus', en: 'adenovirus' }],
    [LIP, { nl: 'lipidenanodeeltje', en: 'lipid nanoparticle' }], ['#ff6b6b', { nl: 'lysosoom', en: 'lysosome' }], [C.rna, 'mRNA']],
  simplified: {
    nl: 'Eén endosoom draagt hier zowel een virus als een lipidenanodeeltje; in werkelijkheid zitten die in aparte blaasjes. De pH-waarden zijn typische waarden (vroeg ≈ 6,5, laat ≈ 5,5, lysosoom ≈ 4,5) en variëren per celtype. Van de klathrine-mand tekenen we enkele triskelia, niet het hele veelvlak; receptoren en adaptoren (AP-2) staan er schematisch, Rab-eiwitten en ESCRT zijn weggelaten. Het adenovirus ontsnapt in werkelijkheid al vroeg, want proteïne VI breekt membranen ook zonder zuur open; hier tonen we beide ontsnappingen na elkaar om het overzichtelijk te houden. Het lysosoom in de laatste stappen staat voor de vele blaasjes waaruit niets ontsnapte; het gescheurde endosoom zelf volgen we niet verder.',
    en: 'A single endosome here carries both a virus and a lipid nanoparticle; in reality these travel in separate vesicles. The pH values are typical (early ≈ 6.5, late ≈ 5.5, lysosome ≈ 4.5) and vary between cell types. Of the clathrin cage we draw a few triskelia, not the whole polyhedron; receptors and adaptors (AP-2) are schematic, Rab proteins and ESCRT are omitted. In reality adenovirus escapes early, since protein VI ruptures membranes without acid as well; here both escapes are shown one after the other to keep it clear. The lysosome in the last steps stands for the many vesicles from which nothing escaped; we do not follow the ruptured endosome itself any further.' },
  parts: [
    { c: C.muted, t: { nl: 'extracellulair', en: 'extracellular' }, m: ['cytosol'], d: { nl: 'Boven de celrand is het buiten de cel; eronder ligt het celvocht (cytosol).', en: 'Above the cell edge is outside the cell; below it lies the cell fluid (cytosol).' },
      p: { nl: 'Extracellulaire ruimte boven, cytosol onder het plasmamembraan.', en: 'Extracellular space above, cytosol below the plasma membrane.' } },
    { c: C.mem, t: { nl: 'celmembraan', en: 'cell membrane' }, d: { nl: 'De rand van de cel: twee lagen vet. Hij stulpt naar binnen en snoert een blaasje af.', en: 'The edge of the cell: two layers of fat. It folds inward and pinches off a vesicle.' },
      p: { nl: 'Plasmamembraan dat invagineert tot een klathrinebeklede kuil.', en: 'Plasma membrane that invaginates into a clathrin-coated pit.' } },
    { c: '#7fc9b6', t: { nl: 'vracht + receptoren', en: 'cargo + receptors' }, d: { nl: 'Ontvangers in de celrand houden de vracht vast die de cel gaat opslokken.', en: 'Receptors in the cell edge hold on to the cargo that the cell is about to swallow.' },
      p: { nl: 'Transmembraanreceptoren die hun lading binden en in de kuil geconcentreerd worden.', en: 'Transmembrane receptors that bind their cargo and are concentrated in the pit.' } },
    { c: '#8fa8ff', t: { nl: 'adaptoren kiezen de vracht', en: 'adaptors select the cargo' }, d: { nl: 'Helper-eiwitten onder de celrand koppelen de ontvangers aan het eiwitmandje.', en: 'Helper proteins under the cell edge link the receptors to the protein cage.' },
      p: { nl: 'Adaptorcomplexen (AP-2) binden sorteersignalen in de receptorstaarten en rekruteren klathrine.', en: 'Adaptor complexes (AP-2) bind sorting signals in receptor tails and recruit clathrin.' } },
    { c: '#8fa8ff', t: { nl: 'klathrine', en: 'clathrin' }, d: { nl: 'Blauwe drie-armige eiwitten die samen een mandje vormen. Daardoor buigt het membraan naar binnen.', en: 'Blue three-armed proteins that together form a cage. This makes the membrane bend inward.' },
      p: { nl: 'Klathrinetriskelions polymeriseren tot een gebogen rooster; na de afsnoering valt de mantel eraf.', en: 'Clathrin triskelions polymerise into a curved lattice; after fission the coat is shed.' } },
    { c: C.prot, t: { nl: 'dynamine', en: 'dynamin' }, m: ['knijpt de hals dicht', 'squeezes the neck shut', 'valt eraf', 'falls off'], d: { nl: 'Een eiwit dat als een spiraal rond de hals draait en die dichtknijpt. Daarna valt het eraf.', en: 'A protein that winds around the neck like a spiral and squeezes it shut. Then it falls off.' },
      p: { nl: 'GTPase die een helix rond de hals vormt en door GTP-hydrolyse membraanfissie veroorzaakt.', en: 'GTPase that assembles a helix around the neck and drives membrane fission by GTP hydrolysis.' } },
    { c: C.mem, t: { nl: 'endosoom', en: 'endosome' }, d: { nl: 'Het blaasje binnen in de cel: een sorteerstation dat steeds zuurder wordt en verder naar binnen schuift.', en: 'The vesicle inside the cell: a sorting station that becomes more and more acidic and moves further in.' },
      p: { nl: 'Vroeg endosoom (pH ≈ 6,5) dat rijpt tot laat endosoom (pH ≈ 5,5).', en: 'Early endosome (pH ≈ 6.5) maturing into a late endosome (pH ≈ 5.5).' } },
    { c: '#ffc247', t: { nl: 'pH-waarde', en: 'pH value' }, m: ['pH 6,9', 'pH 6,8', 'pH 6,6', 'pH 6,5', 'pH 6,4', 'pH 5,9', 'pH 5,5', 'pH 5,2', 'pH 4,6', 'pH 4,5', 'pH 6.9', 'pH 6.8', 'pH 6.6', 'pH 6.5', 'pH 6.4', 'pH 5.9', 'pH 5.5', 'pH 5.2', 'pH 4.6', 'pH 4.5'], d: { nl: 'Hoe zuur het blaasje binnenin is: hoe lager het getal, hoe zuurder. De kleur gaat van groen naar rood.', en: 'How acidic the inside of the vesicle is: the lower the number, the more acidic. The colour goes from green to red.' },
      p: { nl: 'Luminale pH: typisch ≈ 6,5 (vroeg endosoom), ≈ 5,5 (laat endosoom), ≈ 4,5 (lysosoom).', en: 'Luminal pH: typically ≈ 6.5 (early endosome), ≈ 5.5 (late endosome), ≈ 4.5 (lysosome).' } },
    { c: '#5fd3e6', t: { nl: 'v-ATPase pompt H⁺ naar binnen', en: 'v-ATPase pumps H⁺ inward' }, m: ['H⁺'], d: { nl: 'Pompjes in de wand van het blaasje duwen zuurdeeltjes (H⁺) naar binnen, zodat het blaasje zuur wordt.', en: 'Small pumps in the vesicle wall push acid particles (H⁺) inside, so the vesicle turns acidic.' },
      p: { nl: 'Vacuolaire H⁺-ATPase: ATP-gedreven protonpomp die het endosomale lumen verzuurt.', en: 'Vacuolar H⁺-ATPase: ATP-driven proton pump that acidifies the endosomal lumen.' } },
    { c: PINK, t: 'adenovirus', d: { nl: 'Het virus met de eiwitjas. Het ontsnapt uit het blaasje en reist verder naar de kern.', en: 'The virus with the protein coat. It escapes from the vesicle and travels on to the nucleus.' },
      p: { nl: 'Adenoviruscapside, deels ontmanteld (vezels kwijt) na opname.', en: 'Adenovirus capsid, partly disassembled (fibres lost) after uptake.' } },
    { c: '#ff9d5c', t: { nl: 'proteïne VI steekt in het membraan', en: 'protein VI inserts into the membrane' }, d: { nl: 'Een eiwit van het virus prikt in de wand van het blaasje en breekt die open, ook zonder zuur.', en: 'A virus protein pokes into the vesicle wall and breaks it open, even without acid.' },
      p: { nl: 'Proteïne VI, vrijgekomen uit het capside, lyseert het endosoommembraan met een amfipathische helix.', en: 'Protein VI, released from the capsid, lyses the endosomal membrane with an amphipathic helix.' } },
    { c: LIP, t: { nl: 'lipidenanodeeltje', en: 'lipid nanoparticle' }, m: ['slechts enkele procenten van het mRNA ontsnapt', 'only a few per cent of the mRNA escapes'], d: { nl: 'Een vetbolletje met mRNA (vaccin). In het zure blaasje worden zijn vetten positief en wordt de wand zwak; maar een klein deel van het mRNA komt vrij.', en: 'A fat ball carrying mRNA (vaccine). In the acidic vesicle its fats become positive and the wall weakens; only a small part of the mRNA gets out.' },
      p: { nl: 'Ioniseerbare lipiden worden bij lage pH geprotoneerd en destabiliseren het endosoommembraan; slechts enkele procenten van het mRNA ontsnapt.', en: 'Ionisable lipids become protonated at low pH and destabilise the endosomal membrane; only a few per cent of the mRNA escapes.' } },
    { c: C.rna, t: 'mRNA', d: { nl: 'De oranje draad die uit het blaasje ontsnapt: de boodschap met het bouwplan voor een eiwit.', en: 'The orange thread that escapes from the vesicle: the message with the building plan for a protein.' },
      p: { nl: 'Vrijgekomen mRNA in het cytosol, direct beschikbaar voor translatie.', en: 'Released mRNA in the cytosol, directly available for translation.' } },
    { c: C.rrna, t: { nl: 'ribosomen', en: 'ribosomes' }, d: { nl: 'Eiwitfabriekjes die op het vrije mRNA gaan zitten en het eiwit bouwen (groene keten).', en: 'Protein factories that sit down on the free mRNA and build the protein (green chain).' },
      p: { nl: 'Cytosolische 80S-ribosomen die het afgegeven mRNA vertalen.', en: 'Cytosolic 80S ribosomes translating the delivered mRNA.' } },
    { c: '#ff6b6b', t: { nl: 'lysosoom', en: 'lysosome' }, m: ['afbraakenzymen breken alles af', 'enzymes break everything down'], d: { nl: 'Het afvalblaasje van de cel (rode rand). Wat niet ontsnapt, wordt hier door knip-enzymen afgebroken.', en: 'The cell’s waste vesicle (red edge). What does not escape is broken down here by cutting enzymes.' },
      p: { nl: 'Lysosoom (pH ≈ 4,5) met zure hydrolasen; eindpunt van de endolysosomale route.', en: 'Lysosome (pH ≈ 4.5) with acid hydrolases; end point of the endolysosomal pathway.' } },
  ],
  steps: [
    ST(6000, cam(PX, 200, 860), 'De cel verzamelt vracht', 'The cell gathers cargo',
      'Helper-eiwitten brengen receptoren met hun vracht samen op één klein stukje membraan.',
      'Helper proteins bring receptors with their cargo together on one small patch of membrane.'),
    ST(6000, cam(PX, 250, 820), 'Het membraan stulpt in', 'The membrane folds inward',
      'Het eiwit klathrine vormt een gebogen mandje. Daardoor stulpt het membraan naar binnen.',
      'The protein clathrin forms a curved cage. This makes the membrane fold inward.'),
    ST(6000, cam(PX + 40, 300, 760), 'Het blaasje komt los', 'The vesicle comes free',
      'Het eiwit dynamine draait als een spiraal om de hals en knijpt die dicht. Het blaasje komt los.',
      'The protein dynamin winds around the neck like a spiral and squeezes it shut. The vesicle comes free.'),
    ST(7000, cam(600, 400, 900), 'Het blaasje wordt zuur', 'The vesicle turns acidic',
      'Het mandje valt eraf en het blaasje gaat op in een sorteerstation (endosoom). Een pomp maakt het binnenin zuur.',
      'The cage falls off and the vesicle merges with a sorting station (endosome). A pump makes the inside acidic.'),
    ST(7000, cam(870, 560, 1100), 'Steeds zuurder', 'More and more acidic',
      'Het endosoom wordt nog zuurder. Veel virussen en vaccinbolletjes gebruiken dat als seintje om te ontsnappen.',
      'The endosome becomes even more acidic. Many viruses and vaccine particles use this as their cue to escape.'),
    ST(7000, cam(830, 590, 820), 'Het adenovirus breekt uit', 'Adenovirus breaks out',
      'Het adenovirus heeft het zuur niet nodig: een eigen eiwit kan de wand van het blaasje ook zo openbreken.',
      'Adenovirus does not need the acid: one of its own proteins can break the vesicle wall open anyway.'),
    ST(7000, cam(1010, 570, 900), 'Het vaccin-mRNA ontsnapt', 'The vaccine mRNA escapes',
      'In het zure blaasje worden de vetten die het mRNA vasthouden positief. De wand wordt zwak en wat mRNA komt vrij.',
      'In the acidic vesicle, the lipids that hold the mRNA become positive. The wall weakens and some mRNA gets out.'),
    ST(6000, cam(1200, 700, 860), 'De rest wordt afgebroken', 'The rest is broken down',
      'De meeste vracht ontsnapt niet. Ze belandt in de afvalverwerking van de cel (lysosoom) en wordt afgebroken.',
      'Most of the cargo does not escape. It ends up in the cell’s waste processor (lysosome) and is broken down.'),
    ST(7000, cam(820, 500, 1450), 'Twee wegen na de ontsnapping', 'Two paths after the escape',
      'Het virus reist verder naar de kern. Het vrije mRNA wordt meteen door ribosomen gelezen.',
      'The virus travels on to the nucleus. The released mRNA is read by ribosomes straight away.'),
  ],

  svg() {
    return svgOpen(bioDefs) + `
    <path id="en-cyto" fill="url(#gCyto)" d="M-400,${MEM} L2000,${MEM} L2000,1600 L-400,1600Z"/>
    <text x="210" y="${MEM - 36}" font-size="22" fill="${C.muted}" font-family="Inter" opacity=".7">${T2('extracellulair', 'extracellular')}</text>
    <text x="210" y="${MEM + 60}" font-size="22" fill="${C.muted}" font-family="Inter" opacity=".7">cytosol</text>
    <g id="en-mem">${membraanPts(ptsLijn(-400, MEM, 2000, MEM), { w: 22 })}</g>
    <g id="en-clath"></g>
    <g id="en-rec"></g>
    <g id="en-vatp"></g>

    <!-- laatste stap: de microtubulus waarlangs het capside naar de kernporie reist. De rail liep vroeger dwars door het
         capside heen en er was geen motor; nu ligt ze ernaast (RAIL8) en hangt het capside eraan via een dyneïne. -->
    <g id="en-mt" opacity="0">
      ${microtubule(RAIL8.x0, RAIL8.y0, RAIL8.x1, RAIL8.y1, RAIL8.w)}
      ${txt(560, 462, T2('microtubulus', 'microtubule'), '#9aa6c2', 20, 'end')}
    </g>
    <g data-node="adeno" data-color="${PINK}" data-label="${T2('Adenovirus-capside', 'Adenovirus capsid')}">
      <g id="en-virus"></g><circle id="en-virus-a" data-anchor="adeno" cx="${PX}" cy="250" r="1" fill="none"/>
    </g>
    <g data-node="lnp" data-color="${LIP}" data-label="${T2('mRNA-lipidenanodeeltje', 'mRNA lipid nanoparticle')}">
      <g id="en-lnp"></g><circle id="en-lnp-a" data-anchor="lnp" data-pos="below" cx="${PX + 70}" cy="330" r="1" fill="none"/>
    </g>
    <g id="en-ves" pointer-events="none"></g>
    <g data-node="cel" data-color="#ff6b6b" data-label="${T2('Lysosoom · afbraak', 'Lysosome · degradation')}" id="en-lyso" opacity="0">
      <circle data-anchor="cel" data-pos="below" cx="${LY[0]}" cy="${LY[1] + LY[2] + 10}" r="1" fill="none"/>
      <g id="en-lyso-body"></g>
    </g>
    <g data-node="kernimport" data-color="${C.prot}" data-label="${T2('Naar de kernporie', 'On to the nuclear pore')}" id="en-tonuc" opacity="0">
      <circle data-anchor="kernimport" cx="320" cy="690" r="1" fill="none"/>
      <rect x="170" y="700" width="300" height="52" rx="14" fill="rgba(155,123,255,.10)" stroke="${C.prot}" stroke-dasharray="6 5"/>
      ${txt(320, 733, T2('kernporie →', 'nuclear pore →'), C.prot, 21)}
    </g>
    <g data-node="translatie" data-color="${C.rrna}" data-label="${T2('Ribosomen lezen het mRNA', 'Ribosomes read the mRNA')}" id="en-ribo" opacity="0">
      <circle data-anchor="translatie" cx="1210" cy="360" r="1" fill="none"/>
      <g id="en-ribo-body"></g>
    </g>
    <g id="en-notes"></g>
    <g id="en-vbtn">${btn('viruskopie', 1140, 400, T2('een RNA-virus aan het werk →', 'an RNA virus at work →'), C.rna, 188)}</g>
    </svg>`;
  },

  init(svg) {
    const $ = id => svg.getElementById(id);
    /* kuil: k = 0 vlak … .97 bijna afgesnoerd (knop naar het cytosol) */
    const kuil = (step, p) => step === 1 ? .75 * ease(sub(p, .15, .9)) : step === 2 && p < .5 ? lerp(.75, .97, ease(sub(p, 0, .45))) : 0;
    /* plaats op het membraan van de kuil op booglengte sK vanaf het midden; off > 0 = naar het cytosol. Geeft [x, y, draaihoek]. */
    const opKnop = (sK, off, k) => {
      const kk = Math.min(.985, Math.max(0, k)), c = KR * (2 * kk - 1), th0 = Math.acos(Math.max(-1, Math.min(1, -c / KR))), th = sK / KR;
      if (Math.abs(th) <= th0) return [PX + (KR + off) * Math.sin(th), MEM + c + (KR + off) * Math.cos(th), -th * 180 / Math.PI];
      return [PX + Math.sign(sK) * (KR * Math.sin(th0) + Math.abs(sK) - KR * th0), MEM + off, 0];
    };
    /* positie + straal van het blaasje per stap */
    const cargo = (step, p) => {
      // stap 0–1: de vracht ligt buiten op het membraan en zakt mee in de kuil; stap 2 (p ≥ .5): los blaasje
      if (step <= 1 || (step === 2 && p < .5)) return [PX, Math.max(MEM - 52, MEM + KR * (2 * kuil(step, p) - 1)), 0, 7.4];
      // los blaasje: meteen helemaal onder het plasmamembraan (geen overlap van beide dubbellagen), dan iets verder het cytosol in
      if (step === 2) return [PX, lerp(MEM + KR + 23, 320, ease(sub(p, .5, .9))), KR, 7.0];
      if (step === 3) { const u = ease(sub(p, .1, .8)); return [lerp(PX, EE[0], u), lerp(320, EE[1], u), lerp(KR, EE[2], u), lerp(6.9, 6.5, u)]; }
      if (step === 4) { const u = ease(sub(p, .1, .85)); return [lerp(EE[0], LE[0], u), lerp(EE[1], LE[1], u), lerp(EE[2], LE[2], u), lerp(6.5, 5.5, u)]; }
      if (step <= 6) return [LE[0], LE[1], LE[2], 5.5];
      if (step === 7) { const u = ease(sub(p, .1, .7)); return [lerp(LE[0], LY[0], u), lerp(LE[1], LY[1], u), lerp(LE[2], LY[2], u), lerp(5.5, 4.5, u)]; }
      return [LY[0], LY[1], LY[2], 4.5];
    };
    return {
      update(t, s) {
        const { step, p } = s;
        const tt = t / 1000;
        $('en-vbtn').style.visibility = step === 4 ? 'hidden' : '';   // stap 5: de knop viel half buiten beeld (rechtsboven); in de laatste stap staat hij volledig in beeld
        const [cx, cy, cr, pH] = cargo(step, p);

        /* membraan */
        const kn = kuil(step, p);
        const mP = knopPts(-400, MEM, 2000, MEM, PX + 400, KR, kn);
        $('en-cyto').setAttribute('d', ptsPad(mP) + ' L2000,1600 L-400,1600Z');   // binnenin de kuil is het nog 'buiten'
        $('en-mem').innerHTML = membraanPts(mP, { w: 22 });

        /* klathrine */
        let cl = '';
        const clOn = step === 0 ? ease(sub(p, .55, .95)) * .5 : step === 1 ? ease(sub(p, .2, .8))
          : step === 2 ? 1 : step === 3 ? 1 - ease(sub(p, 0, .35)) : 0;
        if (clOn > .01) {
          if (step <= 1 || (step === 2 && p < .5)) {
            /* aaneengesloten mantel tegen de cytosolkant van de kuil: naburige triskelions grijpen in elkaar (34 px uit elkaar, poten ≈ 26 px)
               en één poot wijst naar het membraan en raakt het; de poten reiken nooit tot de buitenkant (klathrine zit enkel aan de cytosolkant).
               De adaptoren (AP-2, op ±50) liggen in de opening tussen de triskelions op ±34 en ±68. */
            for (let i = -6; i <= 6; i++) {
              const [x, y, a] = opKnop(i * 34, 34, kn);
              cl += triskelion(x, y, a - 90 + (i % 2 ? 22 : -22), .86, '#8fa8ff', clOn * clamp(1.2 - Math.abs(i) / 8) * clamp((y - MEM - 26) / 15));
            }
          } else {
            for (let i = 0; i < 18; i++) {   // gesloten mantel rond het losse blaasje, één poot naar het membraan
              const a = i * 20 + 10;
              const tx = cx + Math.cos(a * Math.PI / 180) * (cr + 34), ty = cy + Math.sin(a * Math.PI / 180) * (cr + 34);
              cl += triskelion(tx, ty, a + 180 + (i % 2 ? 22 : -22), .9, '#8fa8ff', clOn * clamp((ty - MEM - 40) / 20));   // nooit boven het plasmamembraan (buiten de cel)
            }
          }
        }
        if (step === 2) {
          // dynamine: ringen rond de hals van de kuil; weg zodra het blaasje los is
          const c = KR * (2 * Math.min(.985, kn || .97) - 1), hc = KR * Math.sin(Math.acos(Math.max(-1, Math.min(1, -c / KR))));
          // de spiraal knijpt de hals dicht (ringen worden smaller); na het loskomen valt dynamine eraf en blijft even zichtbaar
          const sq = ease(sub(p, .1, .5)), hw = p < .5 ? lerp(hc + 30, hc + 14, sq) : 18, dn = 0;
          cl += `<g opacity="${f1(sub(p, 0, .1) * (1 - .4 * ease(sub(p, .5, .9))))}">
            ${[0, 1, 2].map(i => `<ellipse cx="${PX}" cy="${f1(MEM - 10 + i * 13 + dn)}" rx="${f1(hw)}" ry="8" fill="none" stroke="${C.prot}" stroke-width="7"/>`).join('')}
            ${p < .55 ? `<path d="M${f1(PX - hw - 70)},${f1(MEM + 3)} h40" stroke="#fff" stroke-width="4" marker-end="url(#arrow)"/><path d="M${f1(PX + hw + 70)},${f1(MEM + 3)} h-40" stroke="#fff" stroke-width="4" marker-end="url(#arrow)"/>` : ''}
            ${txt(PX + 190, MEM + 56 + dn, T2('dynamine', 'dynamin'), C.prot, 28, 'start', 800)}
            ${txt(PX + 190, MEM + 82 + dn, p < .5 ? T2('knijpt de hals dicht', 'squeezes the neck shut') : T2('valt eraf', 'falls off'), C.text, 20, 'start', 600)}</g>`;   // naast het blaasje, niet op de wand
        }
        $('en-clath').innerHTML = cl;

        /* receptoren (in het membraan, binden de vracht) en adaptoren (AP-2, aan de cytosolkant, binden receptor én klathrine) */
        let rc = '';
        const recOn = step === 0 ? ease(sub(p, .05, .4)) : step === 1 ? 1 : step === 2 ? 1 - ease(sub(p, .7, .95)) : 0;
        const apOn = step === 0 ? ease(sub(p, .3, .6)) : step === 1 ? 1 : step === 2 ? 1 - ease(sub(p, .45, .6)) : 0;
        if (recOn > .01) for (const k of [-1, 1]) {
          const losNu = step === 2 && p >= .5;
          const [x, y, a] = losNu ? [cx + k * Math.sin(24 * Math.PI / 180) * cr, cy + Math.cos(24 * Math.PI / 180) * cr, -k * 24] : opKnop(k * 50, -5, kn);
          rc += `<g opacity="${f1(recOn)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})">${car(x, y, -1, 1.2)}</g>`;
          if (apOn > .01 && !losNu) { const [ax, ay] = opKnop(k * 50, 34, kn); rc += eiwit(ax, ay, 15, 10, '#8fa8ff', { seed: 40 + k, op: apOn, bumps: .1 }); }
        }
        $('en-rec').innerHTML = rc;

        /* endosoom / lysosoom */
        let ves = '';
        if (step >= 2 && step < 8 && cr > 4) {
          // gaten: links waar het virus uitbreekt (stap 5), rechtsboven waar het mRNA ontsnapt (stap 6)
          const gaten = [];
          if (step === 5 && p > .4) { const k = ease(sub(p, .4, .55)); gaten.push([185 - 34 * k, 185 + 34 * k]); }
          if (step === 6) { gaten.push([166, 204]); if (p > .5) { const k = ease(sub(p, .5, .62)); gaten.push([330 - 16 * k, 330 + 16 * k]); } }
          ves = gaten.length ? blaasjeOpen(cx, cy, cr, gaten, { w: 20 })
            : step >= 7 ? blaasje(cx, cy, cr, { w: 20, lumen: 'rgba(255,107,107,.10)', rand: '#ff6b6b' })
            : blaasje(cx, cy, cr, { w: 20 });
          if (step >= 3) ves += `<g opacity="${f1(step === 3 ? ease(sub(p, .45, .7)) : 1)}"><rect x="${f1(cx - 62)}" y="${f1(cy - cr - 54)}" width="124" height="38" rx="12" fill="#0b1224" stroke="${pHcol(pH)}" stroke-width="2.5"/>
            ${txt(cx, cy - cr - 27, `pH ${L({ nl: pH.toFixed(1).replace('.', ','), en: pH.toFixed(1) })}`, pHcol(pH), 24)}</g>`;
        }
        $('en-ves').innerHTML = ves;

        /* v-ATPase-pompen op het endosoom */
        let vat = '';
        if (step >= 3 && step <= 4 && cr > 40) {
          for (const a of [-150, -35, 85]) {
            const x = cx + Math.cos(a * Math.PI / 180) * cr, y = cy + Math.sin(a * Math.PI / 180) * cr;
            vat += vATPase(x, y, a * Math.PI / 180, { s: .6, k: 1 });     // V0 in het membraan, V1-kop naar buiten (cytosol); H⁺ naar het lumen
            const ph = (tt * 60 + a) % 60 / 60;
            vat += `${txt(x - Math.cos(a * Math.PI / 180) * (26 + ph * 30), y - Math.sin(a * Math.PI / 180) * (26 + ph * 30), 'H⁺', '#ff9d5c', 20)}`;
          }
          if (step === 3) vat += `<g opacity="${f1(ease(sub(p, .5, .85)))}">${txt(EE[0], EE[1] + 178, T2('v-ATPase pompt H⁺ naar binnen', 'v-ATPase pumps H⁺ inward'), '#5fd3e6', 22)}</g>`;
        }
        $('en-vatp').innerHTML = vat;

        /* vracht: virus + LNP. Tot het blaasje los is, zitten ze vast aan receptoren in het membraan van de kuil (opKnop);
           daarna schuiven ze naar het midden van het blaasje (zelfde plaats bij de overgang: geen sprong). */
        const los = step > 2 || (step === 2 && p >= .5);
        const off = cr > 40 ? cr * .45 : 50, R0 = KR - 70, jx = R0 * Math.sin(50 / KR), jy = R0 * Math.cos(50 / KR);
        const uL = step === 2 ? ease(sub(p, .55, .95)) : 1;
        const vrachtXY = k => !los ? opKnop(k * 50, -70, kn) : step === 2 ? [cx + k * lerp(jx, off, uL), cy + lerp(jy, 0, uL)] : [cx + k * off, cy];
        // in het losse blaasje iets kleiner getekend, zodat virus en LNP elkaar niet overlappen
        const VR = !los ? 36 : step === 2 ? lerp(36, 31, uL) : 31;
        let [vx, vy] = vrachtXY(-1), esc = 0;
        const vWand = cx - cr + VR + 12;     // stap 6: het capside schuift eerst tegen de wand van het blaasje (daar komt proteïne VI vrij)
        if (step === 5) vx = lerp(cx - off, vWand, ease(sub(p, .05, .3)));
        if (step === 5 && p > .5) { esc = ease(sub(p, .5, 1)); vx = lerp(vWand, cx - cr - 95, esc); vy = lerp(cy, cy - 30, esc); }
        if (step >= 6) { vx = LE[0] - LE[2] - 95; vy = LE[1] - 30; }
        if (step === 8) { const u = ease(sub(p, .15, .85)); vx = lerp(LE[0] - LE[2] - 95, 560, u); vy = lerp(LE[1] - 30, 630, u); }
        const vOp = 1;                       // het ontsnapte virus blijft in beeld (het wordt niet afgebroken)
        $('en-virus').innerHTML = `<g transform="translate(${f1(vx)} ${f1(vy)})" opacity="${f1(vOp)}">${capsid(VR, { fibre: VR / 2, missing: [1, 4], op: 1 })}</g>`;
        /* dyneïne op de rail dat het capside draagt: het verschijnt pas als het capside de microtubulus bereikt heeft,
           anders zou het naar vracht grijpen die er nog niet is. opRail zet de koppen op de wand van de rail. */
        const dynK = step === 8 ? ease(sub(p, .72, .9)) : 0;
        if (dynK > .01) {
          const dp = opRail(RAIL8, clamp((RAIL8.x0 - vx) / (RAIL8.x0 - RAIL8.x1)), -1, 1.1);
          $('en-virus').innerHTML += `<g opacity="${f1(dynK)}">${kinesineGreep(dp.x, dp.y, dp.ang, 1.1, C.prot, t / 1000 * 6, [capsidHoek(vx, vy, VR, 5)])}</g>`;
        }
        const inVes = los && (step < 5 || (step === 5 && esc < .3));   // binnen het blaasje: label links naast het blaasje, niet op het membraan
        /* op de rail staat het naamkaartje anders boven het capside, dwars over de dyneïne heen: dan rechtsonder */
        const opRail8 = step === 8 && p > .6;
        $('en-virus-a').setAttribute('data-pos', opRail8 ? 'below' : '');
        $('en-virus-a').setAttribute('cx', f1(inVes ? cx - cr - 85 : opRail8 ? vx + 64 : vx));
        $('en-virus-a').setAttribute('cy', f1(inVes ? cy : opRail8 ? vy + 44 : vy - 60));

        let [lx, ly] = vrachtXY(1);
        if (step >= 7) { lx = cx + cr * .3; ly = cy; }
        const lOp = step === 7 && p > .75 ? 1 - ease(sub(p, .75, 1)) * .7 : 1;
        $('en-lnp').innerHTML = `<g transform="translate(${f1(lx)} ${f1(ly)})" opacity="${f1(lOp)}">${lnpParticle(VR, 1, { protonated: step >= 6 ? (step === 6 ? ease(sub(p, .1, .5)) : 1) : 0 })}</g>`;
        $('en-lnp-a').setAttribute('cx', f1(lx)); $('en-lnp-a').setAttribute('cy', f1(ly + 56));
        $('en-lnp-a').setAttribute('data-pos', step <= 1 ? 'above' : 'below');   // stap 1–2: label boven het deeltje (niet op het membraan)
        if (step === 0) { $('en-lnp-a').setAttribute('cx', f1(lx + 40)); $('en-lnp-a').setAttribute('cy', f1(ly - 95)); }   // hoger dan het adenoviruslabel: geen overlap
        if (step === 1) { $('en-lnp-a').setAttribute('cx', f1(lx + 130)); $('en-lnp-a').setAttribute('cy', f1(ly - 30)); }   // stap 2: rechts naast het deeltje, boven het membraan

        /* lysosoom */
        const lyOn = step >= 7 ? (step === 7 ? ease(sub(p, .55, .95)) : 1) : 0;
        $('en-lyso').setAttribute('opacity', f1(lyOn));
        $('en-lyso-body').innerHTML = lyOn > .01
          ? `${blaasje(LY[0], LY[1], LY[2], { w: 20, lumen: 'rgba(255,107,107,.11)', rand: '#ff6b6b' })}
             ${[[-60, -40], [40, -70], [70, 30], [-30, 60], [0, -10]].map(([a, b], i) => `<path d="M${LY[0] + a},${LY[1] + b} q10,-12 20,0 t18,4" stroke="#ff9f9f" stroke-width="4" fill="none" opacity=".8"/>`).join('')}
             ${txt(LY[0], LY[1] - LY[2] - 112, T2('lysosoom', 'lysosome'), '#ff6b6b', 34, 'middle', 800)}
             ${txt(LY[0], LY[1] - LY[2] - 76, T2('afbraakenzymen breken alles af', 'enzymes break everything down'), '#ff9f9f', 21)}` : '';

        /* vrijgekomen mRNA + ribosomen */
        const rOn = step === 6 ? ease(sub(p, .55, .95)) : step >= 7 ? 1 : 0;
        $('en-ribo').setAttribute('opacity', f1(rOn));
        if (rOn > .01) {
          const x0 = LE[0] + LE[2] + 40, y0 = LE[1] - 60;
          const u = step === 6 ? ease(sub(p, .6, 1)) : 1;
          const x1 = lerp(x0, 1160, u), y1 = lerp(y0, 400, u);
          $('en-ribo-body').innerHTML = (step === 6 ? `<path d="M${f1(x0)},${f1(y0)} Q${f1((x0 + x1) / 2 + 60)},${f1((y0 + y1) / 2 - 80)} ${f1(x1)},${f1(y1)}" stroke="${C.rna}" stroke-width="4" fill="none" stroke-dasharray="10 8" opacity=".6"/>` : '') + `
            <path d="M${f1(x1 - 60)},${f1(y1)} q16,-14 32,0 t32,0 t32,0" stroke="${C.rna}" stroke-width="5" fill="none"/>
            ${[0, 1, 2].map(i => { const rx = x1 - 44 + i * 34, ry = y1 + (i % 2 ? 7 : -7) - 5; /* mRNA tussen de twee eenheden; vrij ribosoom: grote eenheid boven, keten naar boven */ return ribosoomKlein(rx, ry, { s: 1.15, rot: 180 }) +
              `<path d="M${f1(rx)},${f1(ry - 14)} q${f1(-6 - i * 3)},${f1(-8 - i * 4)} ${f1(2 + i * 2)},${f1(-14 - i * 7)}" stroke="${C.chain}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('')}
            ${txt(x1 + 76, y1 + 8, 'mRNA', C.rna, 22, 'start')}`;
        } else $('en-ribo-body').innerHTML = '';

        $('en-tonuc').setAttribute('opacity', f1(step === 8 ? ease(sub(p, .3, .7)) : 0));
        $('en-mt').setAttribute('opacity', f1(step === 8 ? ease(sub(p, 0, .15)) : 0));

        /* notities */
        let no = '';
        if (step === 0) no += `<g opacity="${f1(ease(sub(p, .25, .6)))}">${txt(PX + 250, MEM - 70, T2('vracht + receptoren', 'cargo + receptors'), C.muted, 22)}
          <line x1="${PX + 180}" y1="${MEM - 62}" x2="${PX + 62}" y2="${MEM - 22}" stroke="${C.muted}" stroke-width="2"/>
          ${txt(PX - 250, MEM + 100, T2('adaptoren kiezen de vracht', 'adaptors select the cargo'), '#8fa8ff', 21)}
          <line x1="${PX - 170}" y1="${MEM + 86}" x2="${PX - 66}" y2="${MEM + 38}" stroke="#8fa8ff" stroke-width="2"/></g>`;
        if (step === 5) {
          no += `<g opacity="${f1(ease(sub(p, .15, .5)))}">${txt(LE[0] - 240, LE[1] + 190, T2('proteïne VI steekt in het membraan', 'protein VI inserts into the membrane'), '#ff9d5c', 22)}
            </g>`;
          /* proteïne VI: komt vrij uit het capside dat tegen de wand ligt, steekt in het membraan (korte helixjes dwars in de dubbellaag)
             en blijft in de gescheurde randen zitten wanneer het gat opengaat (gat = 185° ± 34°, zie hierboven) */
          const kG = ease(sub(p, .4, .55)), uIn = ease(sub(p, .18, .38));
          [[-1, 24, 14], [-1, 8, 5], [1, 8, 5], [1, 24, 14]].forEach(([sg, b0, o1], i) => {
            const ang = (185 + sg * lerp(b0, 34 + o1, kG)) * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
            const mx = cx + ca * cr, my = cy + sa * cr;                       // plaats in de wand
            const sx = vx - VR * .4, sy = vy + (i - 1.5) * 12;                  // vertrekpunt: aan het capside (vx/vy: huidige plaats van het virus)
            const x = lerp(sx, mx, uIn), y = lerp(sy, my, uIn);
            no += `<path d="M${f1(x + ca * 13)},${f1(y + sa * 13)} q${f1(-ca * 13 - sa * 6)},${f1(-sa * 13 + ca * 6)} ${f1(-ca * 26)},${f1(-sa * 26)}" stroke="#ff9d5c" stroke-width="5" fill="none" stroke-linecap="round" opacity="${f1(ease(sub(p, .12, .22)))}"/>`;
          });
        }
        if (step === 6) no += `<g opacity="${f1(ease(sub(p, .2, .55)))}">${txt(LE[0] + 110, LE[1] + 175, T2('slechts enkele procenten van het mRNA ontsnapt', 'only a few per cent of the mRNA escapes'), LIP, 21)}</g>`;
        if (step === 8) {
          /* de twee uitkomsten staan in de vakjes 'kernporie →' en bij de ribosomen; geen extra tekst */
        }
        $('en-notes').innerHTML = no;
      },
    };
  },
};
