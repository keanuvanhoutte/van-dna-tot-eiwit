import { C, T2, svgOpen, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { T, smooth, arrowDefs, arr, panel, spark, tag, sugar } from '../prot/_b_kit.js';
import { eiwit, membraanPts, ptsLijn, blaasje, cisterne, ribosoomKlein, kernEnvelop } from '../../bio.js';
import { capsid, FIBRE, PINK } from './_bits.js';

/*
 * Verhaallijn 1, slothoofdstuk "adenouit" (30-11-2026): het eiwit dat de cel verlaat is deze keer van het virus zelf.
 * De besmette cel maakt de late viruseiwitten, bouwt er in de kern nieuwe viruspartikels mee, en één viraal eiwit (ADP)
 * reist net als een eigen eiwit via ER en Golgi — het komt in het kernmembraan terecht en versnelt het barsten van de cel.
 * Links de kern met het virale DNA, rechtsonder ER en Golgi, plasmamembraan op x = MX; rechts van MX is het buiten de cel.
 * Bronnen:
 * Tollefson et al. 1996 (J Virol 70:2296–2306, PMID 8642656): E3-11.6K is nodig voor efficiënte lysis van de cel en voor het vrijkomen van nakomelingvirus; herdoopt tot adenovirus death protein (ADP).
 * Tollefson et al. 1996 (Virology 220:152–162, PMID 8659107): adp-mutanten repliceren normaal, maar de cellen gaan trager dood.
 * Murali et al. 2014 (J Virol 88:903–912, PMID 24198418): ADP is nodig voor een lytische infectie.
 * UniProt P24935 (ADP, HAdV-2; species C net als HAdV-C5): 101 aa, type I-membraaneiwit (1–40 buitenkant, 41–62 membraan, 63–101 staart),
 *   N-glycaan op Asn14, gepalmitoyleerde staart, eerst in ER en Golgi en uiteindelijk in het kernmembraan; versnelt lysis en celdood.
 * UniProt P04133 (hexon, 952 aa), P12538 (pentonbasis, 571 aa), P11818 (vezel, 581 aa), P03253 (adenain/protease, 204 aa), P24937 (pVI, 250 aa).
 * UniProt P24933 (L4-100K, 807 aa, in het cytoplasma van de gastheer): chaperonne van hexon.
 * Zhu et al. 2023 (J Virol 97:e0146722, PMID 36475768): L4-100K begeleidt de trimerisatie van hexon.
 * Li et al. 2025 (Nat Commun 16:4013; PDB 9IVX): 100K op een onrijp hexontrimeer — vouwen en assemblage van het capside.
 * Pérez-Berná et al. 2014 (J Virol 88:1513–1524, PMC3911601): adenain knipt in het nieuw gebouwde partikel onder meer pVI, pVII, pIIIa, pVIII en L1 52/55K;
 *   zonder die maturatie kan het deeltje niet ontmantelen en is het niet besmettelijk.
 * 3D: PDB 6B1T (heel HAdV-C5-partikel), 1AVP (adenain met zijn 11-aminozuurcofactor, Ding et al. 1996 EMBO J 15:1778), 9IVX (100K op een onrijp hexontrimeer).
 */
const MX = 1160;                                   // plasmamembraan: links de cel, rechts buiten
const NC = [430, 400], NRX = 300, NRY = 230;       // kern
const NDY = 288, MLP = [214, 258];                 // viraal DNA in de kern + de late promoter
const RIB = [[800, 250], [876, 302], [812, 358]];  // drie ribosomen in het cytoplasma
const ERY = 712, GOX = 992;                        // ER en Golgi
const NMEM = [688, 520];                           // plek op het kernmembraan waar ADP eindigt
const NV = [[470, 520], [556, 468], [392, 566], [540, 578], [352, 466]];   // nieuwe viruspartikels in de kern
const HEX = '#ffcf5c', PEN = '#8fb8ff', K100 = '#c9b8ff', PRO = '#ff8a80', ADPC = '#ff9f6b', SUG = '#9fb0cc';
const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });

/* viraal DNA: één roze streng met sporten */
const vdna = (x0, x1, y) => `<path d="M${x0},${y - 6} L${x1},${y - 6}" stroke="${PINK}" stroke-width="6"/><path d="M${x0},${y + 6} L${x1},${y + 6}" stroke="${PINK}" stroke-width="6" opacity=".65"/>` +
  `<path d="${Array.from({ length: Math.floor((x1 - x0) / 13) }, (_, i) => `M${x0 + 7 + i * 13},${y - 4}L${x0 + 7 + i * 13},${y + 4}`).join('')}" stroke="#b86fa8" stroke-width="3" opacity=".55"/>`;

/* hexontrimeer: drie gouden blokjes in een driehoekje */
const hexTri = (cx, cy, s = 1, op = 1) => op <= .01 ? '' : `<g opacity="${f1(op)}">` +
  eiwit(cx, cy - 11 * s, 13 * s, 11 * s, HEX, { seed: 7 }) + eiwit(cx - 12 * s, cy + 8 * s, 13 * s, 11 * s, HEX, { seed: 11 }) +
  eiwit(cx + 12 * s, cy + 8 * s, 13 * s, 11 * s, HEX, { seed: 13 }) + '</g>';

/* ADP in een membraan: kopje buiten, staafje door het membraan, korte staart; met suiker op Asn14 */
function adp(x, y, { op = 1, glyc = 1, vert = true, s = 1 } = {}) {
  if (op <= .01) return '';
  let o = `<g opacity="${f1(op)}" transform="translate(${f1(x)} ${f1(y)}) rotate(${vert ? 0 : 90}) scale(${f1(s)})">`;
  o += eiwit(0, -26, 15, 12, ADPC, { seed: 19 });
  o += `<rect x="-6" y="-14" width="12" height="30" rx="5" fill="${ADPC}"/>`;
  o += `<path d="M0,16 q8,12 -4,20" stroke="${ADPC}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  o += '</g>';
  if (glyc > .01) o += sugar('GlcNAc', x + 16 * s, y - 42 * s, 6 * s, glyc) + sugar('Man', x + 16 * s, y - 56 * s, 6 * s, glyc);
  return o;
}

/* bouwplan (stap 4): x per aminozuur van ADP (101 aa) */
const BX0 = 846, BK = 660 / 101, BY = 228, bx = a => BX0 + (a - 1) * BK;

const SCENE = {
  id: 'adenouit',
  title: { nl: 'Het virus naar buiten: nieuwe partikels', en: 'The virus goes out: new particles' },
  scale: { nl: 'niet op schaal: een viruspartikel (± 90 nm) is veel kleiner dan de kern', en: 'not to scale: a virus particle (± 90 nm) is far smaller than the nucleus' },
  time: { nl: 'laat in de besmetting: ongeveer een dag na het binnenkomen van het virus-DNA', en: 'late in infection: about a day after the viral DNA came in' },
  org: { nl: 'mens, besmet met adenovirus (HAdV-C5)', en: 'human, infected with adenovirus (HAdV-C5)' },
  legend: [[PINK, { nl: 'virus-DNA / partikel', en: 'viral DNA / particle' }], [HEX, { nl: 'hexon', en: 'hexon' }], [PEN, { nl: 'pentonbasis', en: 'penton base' }],
    [FIBRE, { nl: 'vezel', en: 'fibre' }], [K100, { nl: '100K (helper)', en: '100K (helper)' }], [PRO, { nl: 'adenain (schaar)', en: 'adenain (scissors)' }],
    [ADPC, 'ADP'], [SUG, { nl: 'suiker', en: 'sugar' }], [C.rna, 'mRNA'], [C.mem, { nl: 'membraan', en: 'membrane' }]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">3D: een heel adenoviruspartikel PDB <a href="https://www.rcsb.org/structure/6B1T" target="_blank" rel="noopener">6B1T</a>; de schaar adenain met haar cofactor PDB <a href="https://www.rcsb.org/structure/1AVP" target="_blank" rel="noopener">1AVP</a>; de helper 100K op een onrijp hexontrimeer PDB <a href="https://www.rcsb.org/structure/9IVX" target="_blank" rel="noopener">9IVX</a>.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">3D: a complete adenovirus particle PDB <a href="https://www.rcsb.org/structure/6B1T" target="_blank" rel="noopener">6B1T</a>; the scissors adenain with its cofactor PDB <a href="https://www.rcsb.org/structure/1AVP" target="_blank" rel="noopener">1AVP</a>; the helper 100K on a premature hexon trimer PDB <a href="https://www.rcsb.org/structure/9IVX" target="_blank" rel="noopener">9IVX</a>.</p>' },
  simplified: {
    nl: 'Schematisch en niet op schaal. Eén partikel heeft 240 hexonen en 12 pentonbasissen; we tekenen er veel minder. De late mRNA\'s komen van één promoter en worden op veel manieren geknipt en geplakt; dat laten we weg, net als transcriptie, export en translatie zelf (zie de vorige hoofdstukken). Van de eiwitten die adenain knipt tonen we alleen pVI. De kleinere eiwitten die het partikel bij elkaar houden (IIIa, VIII, IX) zijn niet getekend. Dat de cel barst is sterk versneld: in het echt duurt het uren.',
    en: 'Schematic and not to scale. One particle has 240 hexons and 12 penton bases; we draw far fewer. The late mRNAs come from one promoter and are cut and pasted in many ways; we leave that out, as we do transcription, export and translation themselves (see the previous chapters). Of the proteins adenain cuts we show only pVI. The smaller proteins that hold the particle together (IIIa, VIII, IX) are not drawn. The bursting of the cell is strongly sped up: in reality it takes hours.' },
  parts: [
    { c: PINK, t: { nl: 'virus-DNA', en: 'viral DNA' }, m: ['adenovirus', { nl: 'late genen', en: 'late genes' }], d: { nl: 'Het DNA van het virus, in de kern. Hierop staan ook de bouwplannen voor de onderdelen van een nieuw virus.', en: 'The DNA of the virus, in the nucleus. It also holds the building plans for the parts of a new virus.' },
      p: { nl: 'Adenovirusgenoom (lineair dsDNA, ± 36 kb), episomaal in de kern; de late genen staan onder één late promoter.', en: 'Adenovirus genome (linear dsDNA, ± 36 kb), episomal in the nucleus; the late genes sit under one late promoter.' } },
    { c: HEX, t: { nl: 'hexon', en: 'hexon' }, m: ['240', { nl: 'vlakken', en: 'faces' }], d: { nl: 'Het steentje waarmee de vlakken van het virusjasje gebouwd worden. Er zijn er 240 per virus nodig.', en: 'The brick used to build the faces of the virus coat. 240 of them are needed per virus.' },
      p: { nl: 'Hexon (proteïne II, 952 aa): trimeer; 240 hexonen vormen de twintig vlakken van het icosaëdrische capside.', en: 'Hexon (protein II, 952 aa): a trimer; 240 hexons form the twenty faces of the icosahedral capsid.' } },
    { c: PEN, t: { nl: 'pentonbasis', en: 'penton base' }, m: ['12', { nl: 'hoeken', en: 'vertices' }], d: { nl: 'Het steentje voor de twaalf hoeken van het virusjasje.', en: 'The brick for the twelve corners of the virus coat.' },
      p: { nl: 'Pentonbasis (proteïne III, 571 aa): pentameer op elk van de twaalf hoeken van het capside.', en: 'Penton base (protein III, 571 aa): a pentamer at each of the twelve capsid vertices.' } },
    { c: FIBRE, t: { nl: 'vezel', en: 'fibre' }, d: { nl: 'Het steeltje met een knop dat uit elke hoek steekt. Daarmee pakt het virus later een nieuwe cel vast.', en: 'The stalk with a knob that sticks out of each corner. The virus later uses it to grab a new cell.' },
      p: { nl: 'Vezel (proteïne IV, 581 aa): trimeer op de pentonbasis; de knop bindt later CAR op een nieuwe cel.', en: 'Fibre (protein IV, 581 aa): a trimer on the penton base; the knob later binds CAR on a new cell.' } },
    { c: K100, t: { nl: '100K', en: '100K' }, m: [{ nl: 'helper', en: 'helper' }, { nl: 'chaperonne', en: 'chaperone' }], d: { nl: 'Een helper van het virus. Hij houdt de hexonsteentjes in de juiste vorm en brengt ze de kern in.', en: 'A helper of the virus. It keeps the hexon bricks in the right shape and takes them into the nucleus.' },
      p: { nl: 'L4-100K (807 aa, cytoplasmatisch): chaperonne die hexon tot oplosbare trimeren laat vouwen en de trimeren naar de kern begeleidt.', en: 'L4-100K (807 aa, cytoplasmic): chaperone that lets hexon fold into soluble trimers and escorts the trimers to the nucleus.' } },
    { c: PRO, t: { nl: 'adenain', en: 'adenain' }, m: [{ nl: 'schaar', en: 'scissors' }, 'pVI', { nl: 'protease', en: 'protease' }], d: { nl: 'De schaar van het virus. Ze knipt in het pas gebouwde partikel een paar eiwitten bij. Pas dan kan het een volgende cel besmetten.', en: 'The scissors of the virus. It trims a few proteins inside the newly built particle. Only then can it infect a next cell.' },
      p: { nl: 'Adenain (L3-23K, 204 aa): cysteïneprotease dat in het partikel pVI, pVII, pIIIa, pVIII en L1 52/55K knipt; zonder die maturatie kan het deeltje niet ontmantelen.', en: 'Adenain (L3-23K, 204 aa): cysteine protease that cleaves pVI, pVII, pIIIa, pVIII and L1 52/55K inside the particle; without that maturation the particle cannot uncoat.' } },
    { c: ADPC, t: 'ADP', m: [{ nl: 'viraal eiwit', en: 'viral protein' }, 'E3-11.6K', 'Asn14'], d: { nl: 'Een eiwit van het virus dat wél de weg van de cel neemt: via het ER en het Golgi. Het eindigt rond de kern en helpt de cel sneller barsten.', en: 'A protein of the virus that does take the cell\'s own route: via the ER and the Golgi. It ends up around the nucleus and helps the cell burst sooner.' },
      p: { nl: 'Adenovirus death protein (E3-11.6K, 101 aa): type I-membraaneiwit met N-glycaan op Asn14 en gepalmitoyleerde staart; eerst in ER en Golgi, uiteindelijk in het kernmembraan; versnelt lysis en de vrijstelling van nakomelingvirus.', en: 'Adenovirus death protein (E3-11.6K, 101 aa): type I membrane protein with an N-glycan on Asn14 and a palmitoylated tail; first in ER and Golgi, finally in the nuclear membrane; accelerates lysis and the release of progeny virus.' } },
    { c: C.prot, t: { nl: 'RNA-polymerase', en: 'RNA polymerase' }, d: { nl: 'De paarse bolletjes op het virus-DNA: het enzym van de cel dat de bouwplannen afschrijft. Elk mRNA hangt nog aan zijn eigen enzym.', en: 'The purple blobs on the viral DNA: the cell\'s enzyme that copies the building plans. Each mRNA still hangs from its own enzyme.' },
      p: { nl: 'Cellulair RNA-polymerase II transcribeert de late genen vanaf de late promoter; elk ontluikend transcript zit nog aan zijn polymerase.', en: 'Cellular RNA polymerase II transcribes the late genes from the late promoter; each nascent transcript is still attached to its polymerase.' } },
    { c: C.rrna, t: { nl: 'ribosomen', en: 'ribosomes' }, d: { nl: 'De kleine eiwitfabriekjes op het mRNA in het cytoplasma. Elk nieuw steentje hangt eerst aan zijn ribosoom.', en: 'The little protein factories on the mRNA in the cytoplasm. Each new brick first hangs from its ribosome.' },
      p: { nl: 'Ribosomen van de gastheer vertalen de late virale mRNA\'s; de ontluikende keten verlaat het ribosoom via de uitgangstunnel.', en: 'Host ribosomes translate the late viral mRNAs; the nascent chain leaves the ribosome through the exit tunnel.' } },
    { c: C.rna, t: 'mRNA', m: [{ nl: 'late mRNA', en: 'late mRNA' }], d: { nl: 'De kopie van een bouwplan. Ze gaat de kern uit naar de ribosomen.', en: 'The copy of a building plan. It leaves the nucleus for the ribosomes.' },
      p: { nl: 'Late mRNA\'s: alle van één late promoter, met dezelfde leider en verschillende 3′-einden.', en: 'Late mRNAs: all from one late promoter, with the same leader and different 3′ ends.' } },
    { c: C.mem, t: { nl: 'celmembraan', en: 'cell membrane' }, m: [{ nl: 'barsten', en: 'bursting' }, { nl: 'lysis', en: 'lysis' }], d: { nl: 'De rand van de cel. Op het einde scheurt ze, en dan komen de nieuwe virussen vrij.', en: 'The edge of the cell. At the end it tears, and the new viruses come free.' },
      p: { nl: 'Plasmamembraan; adenovirus is niet omhuld en komt vrij door lysis van de cel, niet door knopvorming of exocytose.', en: 'Plasma membrane; adenovirus is non-enveloped and is released by lysis of the cell, not by budding or exocytosis.' } },
  ],
  steps: [
    ST(7500, FULL, 'Het virus laat zichzelf bouwen', 'The virus has itself built',
      'Laat in de besmetting maakt de cel vooral nog eiwitten van het virus. Daarmee worden in de kern nieuwe viruspartikels gebouwd.',
      'Late in infection the cell mostly makes proteins of the virus. With those, new virus particles are built in the nucleus.'),
    ST(9000, cam(390, 296, 780), 'Eén schakelaar, veel bouwplannen', 'One switch, many building plans',
      'Vanaf één plek op het virus-DNA worden de bouwplannen voor de onderdelen afgeschreven. Het mRNA gaat de kern uit.',
      'From one spot on the viral DNA the plans for the parts are copied. The mRNA leaves the nucleus.'),
    ST(9500, cam(760, 360, 900), 'De onderdelen worden gemaakt', 'The parts are made',
      'Ribosomen maken de steentjes van het virusjasje. Een helper van het virus, 100K, vouwt de hexonsteentjes per drie en brengt ze de kern in.',
      'Ribosomes make the bricks of the virus coat. A helper of the virus, 100K, folds the hexon bricks in threes and takes them into the nucleus.'),
    ST(9500, cam(450, 512, 780), 'In de kern wordt gebouwd', 'Building happens in the nucleus',
      'De steentjes klikken rond het virus-DNA tot een nieuw partikel. Een schaar van het virus knipt er een paar eiwitten bij: nu is het besmettelijk.',
      'The bricks click around the viral DNA into a new particle. Scissors of the virus trim a few proteins inside it: now it is infectious.'),
    ST(8000, cam(1180, 222, 880), 'Het bouwplan van ADP', 'The building plan of ADP',
      'ADP is een klein viraal eiwit met een stuk dat in een membraan blijft steken. Vooraan komt een suiker op, achteraan een vettige staart.',
      'ADP is a small viral protein with a piece that stays stuck in a membrane. At the front a sugar is added, at the back a greasy tail.'),
    ST(9000, cam(770, 600, 920), 'Eén viruseiwit neemt de weg van de cel', 'One viral protein takes the cell\'s route',
      'ADP wordt in het ER gemaakt, krijgt in het Golgi zijn suiker en komt daarna in het membraan rond de kern terecht.',
      'ADP is made in the ER, gets its sugar in the Golgi, and then ends up in the membrane around the nucleus.'),
    ST(9500, FULL, 'De cel barst, het virus komt vrij', 'The cell bursts, the virus comes free',
      'ADP laat de cel sneller kapotgaan. De cel scheurt open en de nieuwe partikels komen naar buiten: eiwitten van het virus zelf.',
      'ADP makes the cell break down sooner. The cell tears open and the new particles come out: proteins of the virus itself.'),
    ST(8500, FULL, 'Einde van verhaal 1', 'End of story 1',
      'Het virus-DNA kwam de kern binnen en eindigt als eiwitten buiten de cel — maar het zijn eiwitten van het virus, niet van de cel.',
      'The viral DNA entered the nucleus and ends up as proteins outside the cell — but they are proteins of the virus, not of the cell.'),
  ],
  loop: false,
  svg() {
    const nucP = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 6.2832; return [NC[0] + NRX * Math.cos(a), NC[1] + NRY * Math.sin(a)]; });
    let er = '';
    er += cisterne(760, ERY, { vert: false, len: 300, dik: 26, buig: -12 }) + cisterne(770, ERY + 70, { vert: false, len: 300, dik: 26, buig: -12 });
    [660, 710, 760, 810, 860].forEach((x, i) => { er += ribosoomKlein(x, ERY - 24 - (i % 2) * 2, { s: .8 }); });
    let go = '';
    [GOX, GOX + 35, GOX + 70, GOX + 105].forEach((x, i) => { go += cisterne(x, ERY - 60, { len: 200 - i * 14, dik: 20, buig: 26, w: 9 }); });
    return svgOpen(arrowDefs('ad', { m: C.muted, w: '#fff' })) + `
    <rect x="-600" y="-600" width="${MX + 600}" height="2100" fill="url(#gCyto)"/>
    <rect x="${MX}" y="-600" width="1200" height="2100" fill="#0b1326"/>
    <g id="ad-nuc" data-node="kern" data-color="#9db4d8" data-label="${T2('Celkern', 'Nucleus')}">
      ${kernEnvelop(nucP, { closed: true, poriën: [.06, .3, .55, .82] })}
      <ellipse cx="${NC[0]}" cy="${NC[1]}" rx="${NRX - 14}" ry="${NRY - 14}" fill="url(#gNuc)" opacity=".7"/>
      <circle data-anchor="kern" cx="${NC[0]}" cy="${NC[1] - NRY - 24}" r="1" fill="none"/></g>
    <g data-node="adeno" data-color="${PINK}" data-label="${T2('← Adenovirus', '← Adenovirus')}">
      <rect x="${MLP[0]}" y="${NDY - 15}" width="${MLP[1] - MLP[0]}" height="30" rx="6" fill="#ffc247" fill-opacity=".22" stroke="#ffc247" stroke-width="2"/>
      ${vdna(180, 660, NDY)}
      <circle data-anchor="adeno" cx="420" cy="${NDY - 26}" r="1" fill="none"/></g>
    <g data-node="er" data-color="${C.mem}" data-label="${T2('ER', 'ER')}">${er}<circle data-anchor="er" cx="760" cy="${ERY - 56}" r="1" fill="none"/></g>
    <g data-node="golgi" data-color="${C.mem}" data-label="${T2('Golgi', 'Golgi')}">${go}<circle data-anchor="golgi" cx="${GOX + 52}" cy="${ERY - 126}" r="1" fill="none"/></g>
    <g>${membraanPts(ptsLijn(MX, -120, MX, 404, 14), { w: 24 })}${membraanPts(ptsLijn(MX, 636, MX, 1020, 12), { w: 24 })}</g>
    <g id="ad-gap">${membraanPts(ptsLijn(MX, 404, MX, 636, 8), { w: 24 })}</g>
    <g id="ad-dyn"></g>
    <g id="ad-panel"></g>
    <g id="ad-lbl"></g>
    </svg>`;
  },
  init(svg, api) {
    const $ = id => svg.getElementById(id);
    /* de drie late eiwitten die we tekenen: kleur, ribosoom, naam-x */
    const LATE = [[HEX, 0], [PEN, 1], [FIBRE, 2]];
    /* scheuren bij het barsten (stap 6) */
    const CRACK = [[[760, 300], [900, 420], [1020, 390], [MX, 470]], [[700, 640], [860, 700], [1000, 660], [MX, 580]], [[640, 180], [820, 150], [980, 230], [MX, 300]]];
    return {
      update(t, s) {
        const { step, p } = s;
        /* ---------- toestand ---------- */
        const promK = step < 1 ? 0 : step === 1 ? ease(sub(p, .05, .2)) : 1;
        const rnaK = step < 1 ? 0 : step === 1 ? ease(sub(p, .2, .6)) : 1;              // late mRNA's groeien
        const outK = step < 1 ? 0 : step === 1 ? ease(sub(p, .6, 1)) : 1;               // mRNA de kern uit
        const makeK = i => step < 2 ? 0 : step === 2 ? ease(sub(p, .04 + i * .06, .22 + i * .06)) : 1;
        const triK = step < 2 ? 0 : step === 2 ? ease(sub(p, .34, .52)) : 1;            // 100K maakt een trimeer
        const impK = step < 2 ? 0 : step === 2 ? ease(sub(p, .56, .94)) : 1;            // trimeer de kern in
        const asmK = step < 3 ? 0 : step === 3 ? ease(sub(p, .04, .5)) : 1;             // partikel wordt gebouwd
        const cutK = step < 3 ? 0 : step === 3 ? ease(sub(p, .56, .78)) : 1;            // adenain knipt
        const ripeK = step < 3 ? 0 : step === 3 ? ease(sub(p, .78, 1)) : 1;             // rijp en besmettelijk
        const erK = step < 5 ? 0 : step === 5 ? sub(p, 0, 1) : 1;                       // ADP via ER en Golgi
        const burst = step < 6 ? 0 : step === 6 ? ease(sub(p, .22, .62)) : 1;           // de cel scheurt
        const flyK = step < 6 ? 0 : step === 6 ? ease(sub(p, .46, 1)) : 1;              // partikels naar buiten

        let dy = '';
        /* ---------- stap 1: late promoter → mRNA → de kern uit ---------- */
        if (promK > .01 && step <= 1) dy += `<rect x="${MLP[0]}" y="${NDY - 15}" width="${MLP[1] - MLP[0]}" height="30" rx="6" fill="#ffc247" fill-opacity="${f1(.35 * promK)}"/>`;
        /* elk late mRNA hangt aan zijn eigen RNA-polymerase op het virus-DNA; hoe verder van de promoter, hoe langer het RNA (kerstboom) */
        if (rnaK > .01) for (let r = 0; r < 3; r++) {
          const k = clamp(rnaK * 1.5 - (2 - r) * .25);
          if (k <= .02) continue;
          const x0 = MLP[1] + 30 + r * 96, po = step >= 2 ? .4 : 1;
          const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * k; pts.push([x0 + u * 70, NDY - 16 - u * 96 + Math.sin(u * 11 + r) * 9]); }
          dy += `<path d="${smooth(pts)}" stroke="${C.rna}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f1(po)}"/>`;
          dy += eiwit(x0, NDY - 2, 17, 15, C.prot, { seed: 71 + r, op: po * clamp(k * 4) });
        }
        if (step === 1 && outK > .01) {
          const path = [[400, NDY - 100], [600, 200], [NC[0] + NRX - 40, 250], [760, 300]];
          for (let r = 0; r < 3; r++) {
            const k = clamp(outK * 1.4 - r * .18);
            if (k <= .02) continue;
            const u = k * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j;
            const x = lerp(path[j][0], path[j + 1][0], f), y = lerp(path[j][1], path[j + 1][1], f);
            const pts = []; for (let i = 0; i <= 6; i++) pts.push([x + i * 9, y + Math.sin(i * 1.4) * 7]);
            dy += `<path d="${smooth(pts)}" stroke="${C.rna}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
          }
        }
        /* ---------- stap 2: ribosomen maken de steentjes, 100K vouwt hexon en brengt het naar de kern ---------- */
        /* drie ribosomen op een mRNA in het cytoplasma; elk nieuw eiwit hangt eerst met zijn keten aan zijn ribosoom */
        if (step === 2) RIB.forEach(([rx, ry], i) => {
          const o = sub(p, 0, .08);
          dy += `<path d="M${rx - 44},${ry + 2} q22,-10 44,-2 t44,0" stroke="${C.rna}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${f1(.8 * o)}"/>` + ribosoomKlein(rx, ry, { s: 1.6, op: o });
          const k = makeK(i), hold = i === 0 ? 1 - sub(triK, .2, .6) : 1;
          if (k > .01) dy += `<path d="M${rx + 12},${ry - 10} q${i === 0 ? 18 : 20},4 ${i === 0 ? 30 : 34},${i === 0 ? 30 : 34}" stroke="${C.chain}" stroke-width="3" fill="none" opacity="${f1(k * hold)}"/>`;
        });
        if (step >= 2 && step <= 3) LATE.forEach(([col, ri], i) => {
          const k = makeK(i), [rx, ry] = RIB[ri];
          if (k <= .01) return;
          if (i === 0) {
            /* drie hexonmonomeren bij het ribosoom; 100K maakt er een trimeer van en neemt het mee */
            const tx = lerp(rx + 70, 960, 0), ty = ry + 70;
            if (triK < .99) [[-26, 0], [0, -18], [24, 6]].forEach(([dx, dyy], j) => {
              dy += eiwit(lerp(rx + 46 + dx, tx + dx * (1 - triK), triK), lerp(ry + 30 + dyy, ty + dyy * (1 - triK), triK), 13, 11, HEX, { seed: 7 + j * 2, op: k * (1 - sub(triK, .8, 1)) });
            });
            if (triK > .8) {
              const path = [[960, ty], [860, 470], [700, 500], [NC[0] + 120, 470]];
              const u = impK * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j;
              let hx = lerp(path[j][0], path[j + 1][0], f), hy = lerp(path[j][1], path[j + 1][1], f);
              /* stap 4: het trimeer schuift in het nieuwe partikel en wordt er een deel van */
              const inK = step === 3 ? ease(clamp(asmK * 1.8)) : 0;
              hx = lerp(hx, NV[0][0] + 26, inK); hy = lerp(hy, NV[0][1] - 22, inK);
              dy += eiwit(hx + 30, hy - 6, 20, 15, K100, { seed: 31, op: step === 3 ? 1 - inK : 1 }) + hexTri(hx, hy, 1, step === 3 ? 1 - sub(asmK, .5, .62) : 1);   // 100K houdt het trimeer vast tot het in het partikel zit
            }
          } else {
            dy += eiwit(rx + 52, ry + 34, i === 1 ? 17 : 13, i === 1 ? 14 : 11, col, { seed: 37 + i, op: k });
            if (i === 2) dy += `<path d="M${rx + 52},${ry + 46} q6,22 -6,34" stroke="${FIBRE}" stroke-width="4" fill="none" opacity="${f1(k)}"/><circle cx="${rx + 44}" cy="${ry + 84}" r="6" fill="${FIBRE}" opacity="${f1(k)}"/>`;
          }
        });
        /* ---------- stap 3: assemblage in de kern + adenain ---------- */
        if (step === 3) {
          const cx = NV[0][0], cy = NV[0][1];
          if (asmK < .96) {
            /* losse steentjes vliegen naar de bouwplek */
            for (let i = 0; i < 9; i++) {
              const a = i / 9 * 6.2832, k = clamp(asmK * 1.3 - (i % 3) * .08);
              const col = i % 3 === 0 ? HEX : i % 3 === 1 ? PEN : FIBRE;
              const x = lerp(cx + Math.cos(a) * 150, cx + Math.cos(a) * 42, ease(k)), y = lerp(cy + Math.sin(a) * 112, cy + Math.sin(a) * 34, ease(k));
              dy += eiwit(x, y, 12, 10, col, { seed: 53 + i, op: (1 - sub(k, .85, 1)) });
            }
          }
          if (asmK > .5) dy += `<g transform="translate(${cx} ${cy})">${capsid(44, { op: sub(asmK, .5, 1), fibre: 30 })}</g>`;
          if (cutK > .01) {
            dy += eiwit(cx + 22, cy - 16, 15, 12, PRO, { seed: 61, op: cutK * (1 - sub(ripeK, .6, 1)) });   // adenain zit in het partikel en knipt daar
            dy += spark(cx + 20, cy - 14, sub(p, .6, .74), PRO) + spark(cx - 18, cy + 18, sub(p, .68, .82), PRO);
          }
          if (ripeK > .01) dy += `<circle cx="${cx}" cy="${cy}" r="${f1(50 + 12 * ripeK)}" fill="${PINK}" opacity="${f1(.18 * ripeK * (1 - sub(p, .94, 1)))}"/>`;
        }
        /* stap 6: de route van ADP (ER → Golgi → kernmembraan) als stippellijn, en ADP blijft ook in ER en Golgi zitten */
        if (step === 5) {
          const ro = sub(erK, .28, .4) * (1 - .75 * sub(erK, .8, .92));   // op het einde vager, zodat het label bij het kernmembraan leesbaar blijft
          if (ro > .01) dy += `<path d="M836,${ERY - 18} Q${GOX - 40},${ERY - 120} ${GOX + 20},${ERY - 70} Q${GOX - 30},620 ${NMEM[0] + 40},${NMEM[1] + 10}" stroke="${ADPC}" stroke-width="3" fill="none" stroke-dasharray="8 8" opacity="${f1(.55 * ro)}" marker-end="url(#ad-m)"/>`;
          if (erK >= .33) dy += adp(812, ERY + 6, { glyc: 0, s: .7, op: .8 });
          if (erK >= .52) dy += adp(GOX + 48, ERY - 30, { glyc: 1, s: .6, op: .8 });
        }
        /* de afgewerkte partikels blijven vanaf stap 4 in de kern liggen (in stap 6 vliegen ze naar buiten) */
        if (step >= 4) NV.forEach(([x, y], i) => {
          if (step >= 6 && i < 4) return;
          dy += `<g transform="translate(${x} ${y})">${capsid(i === 0 ? 44 : 34, { fibre: i === 0 ? 30 : 24 })}</g>`;
        });
        /* ---------- stap 5: ADP via ER en Golgi naar het kernmembraan ---------- */
        if (step === 5) {
          const k1 = sub(erK, 0, .3), k2 = sub(erK, .3, .5), k3 = sub(erK, .52, .74), k4 = sub(erK, .76, 1);
          if (erK < .33) {
            const len = ease(sub(k1, 0, .6)), gl = sub(k1, .62, 1);
            const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * len; pts.push([790 + u * 30, ERY - 10 + u * 26 + Math.sin(u * 9) * 4]); }
            if (len > .02) dy += `<path d="${smooth(pts)}" stroke="${C.chain}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
            if (len > .5) dy += adp(812, ERY + 6, { glyc: 0, s: .7, op: sub(k1, .5, .62) });
            if (gl > .01) dy += sugar('GlcNAc', 828, ERY - 24, 6, gl);
          }
          const ves = (x0, y0, x1, y1, k) => { const x = lerp(x0, x1, ease(k)), y = lerp(y0, y1, ease(k)) - Math.sin(k * Math.PI) * 26; return blaasje(x, y, 16, { w: 7 }) + adp(x, y + 2, { glyc: 0, s: .34 }); };
          if (erK >= .3 && erK < .52) dy += ves(856, ERY - 4, GOX + 20, ERY - 40, k2);
          if (erK >= .52 && erK < .76) dy += ves(GOX + 110, ERY - 48, 820, 600, k3);
          if (erK >= .74) {
            const x = lerp(820, NMEM[0], ease(k4)), y = lerp(600, NMEM[1], ease(k4));
            dy += adp(x, y, { s: lerp(.6, .85, k4), vert: false });
          }
        }
        /* vanaf stap 6 zit ADP in het kernmembraan */
        if (step >= 6) [0, 1, 2].forEach(i => { dy += adp(NMEM[0] + 4, NMEM[1] - 54 + i * 54, { s: .8, vert: false }); });
        /* ---------- stap 6: de cel scheurt en de partikels komen vrij ---------- */
        if (step === 6) {
          CRACK.forEach((pts, i) => {
            const k = clamp(burst * 1.4 - i * .12);
            if (k <= .02) return;
            const n = Math.max(2, Math.round(k * pts.length * 6)), P = [];
            for (let j = 0; j < n; j++) { const u = j / (pts.length * 6 - 1) * (pts.length - 1), q = Math.min(pts.length - 2, Math.floor(u)), f = u - q; P.push([lerp(pts[q][0], pts[q + 1][0], f), lerp(pts[q][1], pts[q + 1][1], f) + Math.sin(j * 1.7) * 7]); }
            dy += `<path d="${smooth(P)}" stroke="#0b1326" stroke-width="9" fill="none" stroke-linecap="round" opacity="${f1(.8 * k)}"/>`;
          });
          /* vier partikels verlaten de cel door de scheur */
          const path = [[470, 520], [760, 500], [1040, 510], [MX + 90, 520], [1480, 470]];
          for (let i = 0; i < 4; i++) {
            const k = clamp(flyK * 1.3 - i * .24);
            if (k <= .02) continue;
            const u = k * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j;
            const x = lerp(path[j][0], path[j + 1][0], f) + (i - 1.5) * 44 * k, y = lerp(path[j][1], path[j + 1][1], f) + (i - 1.5) * 78 * k;
            dy += `<g transform="translate(${f1(x)} ${f1(y)})">${capsid(32, { fibre: 22 })}</g>`;
          }
        }
        if (step === 7) [[1300, 420], [1420, 548], [1250, 620], [1480, 330]].forEach(([x, y], i) => {
          dy += `<g transform="translate(${x} ${y})">${capsid(32, { fibre: 22, op: sub(p, i * .07, .2 + i * .07) })}</g>`;
        });
        $('ad-gap').setAttribute('opacity', f1(1 - burst));
        $('ad-nuc').setAttribute('opacity', f1(1 - .55 * burst));
        $('ad-dyn').innerHTML = dy;

        /* ---------- panelen ---------- */
        let pn = '';
        if (step === 4) {
          const k = sub(p, .05, .3);
          let o = `<rect x="800" y="78" width="760" height="300" rx="18" fill="#0b1326" opacity=".92"/>` + panel(800, 78, 760, 300, { col: ADPC, op: 1 });
          o += T(1180, 126, T2('ADP (E3-11.6K) · 101 aminozuren', 'ADP (E3-11.6K) · 101 amino acids'), { size: 27, col: '#fff', w: 800 });
          const seg = [[1, 40, ADPC, .3, T2('buitenkant', 'outside')], [41, 62, C.mem, .75, T2('in het membraan', 'in the membrane')], [63, 101, ADPC, .5, T2('staart binnen', 'tail inside')]];
          seg.forEach(([a, b, col, fo, lab], i) => {
            const kk = sub(p, .1 + i * .07, .22 + i * .07);
            o += `<rect x="${f1(bx(a))}" y="${BY - 22}" width="${f1(bx(b + 1) - bx(a))}" height="44" rx="8" fill="${col}" fill-opacity="${fo}" stroke="${col}" stroke-width="2.5" opacity="${f1(kk)}"/>`;
            o += T((bx(a) + bx(b + 1)) / 2, BY + 48, lab, { size: 17, col, w: 700, op: kk });
          });
          const kG = sub(p, .42, .56), kP = sub(p, .58, .72);
          o += `<path d="M${f1(bx(14))},${BY - 24} L${f1(bx(14))},${BY - 44}" stroke="${SUG}" stroke-width="2.5" opacity="${f1(kG)}"/>` + sugar('GlcNAc', bx(14), BY - 52, 8, kG) + sugar('Man', bx(14), BY - 70, 8, kG);
          o += T(bx(14) + 20, BY - 60, T2('suiker op Asn14', 'sugar on Asn14'), { size: 17, col: SUG, anchor: 'start', op: kG });
          o += `<path d="M${f1(bx(99))},${BY + 24} l0,16" stroke="#ffd79a" stroke-width="4" stroke-linecap="round" opacity="${f1(kP)}"/>`;
          o += T(bx(101), BY + 88, T2('vettige staart', 'greasy tail'), { size: 17, col: '#ffd79a', anchor: 'end', op: kP });
          o += T(1180, 352, T2('één stuk blijft in het membraan steken: ADP komt nooit los in de ruimte buiten', 'one piece stays stuck in the membrane: ADP never comes loose outside'), { size: 18, col: C.muted, op: sub(p, .74, .9) });
          pn += `<g opacity="${f1(k)}">${o}</g>`;
        }
        if (step === 7) {
          const k = sub(p, .35, .6);
          let o = `<rect x="624" y="52" width="936" height="176" rx="18" fill="#0b1326" opacity=".93"/>` + panel(624, 52, 936, 176, { col: C.ok, op: 1 });
          o += T(1092, 94, T2('Verhaal 1 in één zin', 'Story 1 in one line'), { size: 26, col: C.ok, w: 800 });
          const chainL = [['adenovirus', PINK], [T2('virus-DNA in de kern', 'viral DNA in the nucleus'), PINK], [T2('late eiwitten', 'late proteins'), HEX], [T2('nieuwe partikels', 'new particles'), PINK], [T2('de cel barst', 'the cell bursts'), ADPC]];
          const FS = 15, wOf = str => Math.max(40, str.replace(/<[^>]+>/g, '').length * FS * .66 + 20);
          const tot = chainL.reduce((a, [str]) => a + wOf(str), 0) + 22 * (chainL.length - 1);
          let x = 1092 - tot / 2;
          chainL.forEach(([str, c], i) => {
            const kk = sub(p, .4 + i * .08, .5 + i * .08), w = wOf(str);
            o += tag(x + w / 2, 148, str, c, { fs: FS, op: kk, w });
            if (i < chainL.length - 1) o += arr(x + w + 2, 148, x + w + 18, 148, C.muted, 'ad-m', { w: 3, op: kk });
            x += w + 22;
          });
          o += T(1092, 204, T2('de eiwitten die buiten komen, zijn van het virus zelf', 'the proteins that come out belong to the virus itself'), { size: 19, col: C.muted, op: sub(p, .8, .95) });
          pn += `<g opacity="${f1(k)}">${o}</g>`;
        }
        $('ad-panel').innerHTML = pn;

        /* ---------- labels ---------- */
        let lb = '';
        const Lb = (x, y, str, o = {}) => { lb += T(x, y, str, { size: 24, ...o }); };
        if (step === 0 || step === 7) {
          Lb(NC[0], NC[1] - NRY - 34, T2('kern', 'nucleus'), { col: '#9db4d8', size: 26, w: 800 });
          Lb(760, ERY + 128, 'ER', { col: C.mem, size: 26, w: 800 });
          Lb(1380, step === 7 ? 282 : 160, T2('buiten de cel', 'outside the cell'), { col: C.muted, size: 24, w: 800 });
        }
        if (step === 0) {
          Lb(176, 112, T2('besmette cel', 'infected cell'), { col: PINK, size: 26, w: 800 });
          const k = sub(p, .2, .85), path = [[380, 300], [700, 240], [880, 330], [700, 480], [500, 520], [860, 640], [1040, 600], [MX + 60, 520], [1380, 470]];
          const n = Math.max(2, Math.round(k * 60)), P = [];
          for (let i = 0; i < n; i++) { const u = i / 59 * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j; P.push([lerp(path[j][0], path[j + 1][0], f), lerp(path[j][1], path[j + 1][1], f)]); }
          if (k > .02) lb += `<path d="${smooth(P)}" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="10 9" opacity=".75" marker-end="url(#ad-w)"/>`;
        }
        if (step === 1) {
          Lb((MLP[0] + MLP[1]) / 2, NDY + 44, T2('late promoter', 'late promoter'), { col: '#ffc247', size: 17, w: 800, op: sub(p, .08, .2) });
          Lb(620, NDY + 44, T2('virus-DNA', 'viral DNA'), { col: PINK, size: 18, w: 800, anchor: 'end', op: sub(p, 0, .12) });
          Lb(430, NDY - 130, T2('bouwplannen (mRNA)', 'building plans (mRNA)'), { col: C.rna, size: 18, w: 800, op: sub(p, .34, .46) });
          Lb(812, 282, T2('de kern uit', 'out of the nucleus'), { col: C.rna, size: 17, w: 800, op: sub(p, .7, .84) });
        }
        if (step === 2) {
          Lb(RIB[0][0] - 48, RIB[0][1] - 24, T2('ribosomen', 'ribosomes'), { col: C.muted, size: 18, w: 800, anchor: 'end' });
          Lb(900, 420, T2('hexon', 'hexon'), { col: HEX, size: 18, w: 800, op: sub(p, .1, .2) * (1 - sub(p, .6, .7)) });
          Lb(RIB[1][0] + 76, RIB[1][1] + 36, T2('pentonbasis', 'penton base'), { col: PEN, size: 17, w: 800, anchor: 'start', op: sub(p, .16, .26) });
          Lb(RIB[2][0] + 70, RIB[2][1] + 104, T2('vezel', 'fibre'), { col: FIBRE, size: 17, w: 800, anchor: 'start', op: sub(p, .22, .32) });
          Lb(1000, 462, T2('100K vouwt per drie', '100K folds in threes'), { col: K100, size: 17, w: 800, anchor: 'start', op: sub(p, .36, .5) * (1 - sub(p, .66, .76)) });
          Lb(NC[0] + 120, 414, T2('hexon de kern in', 'hexon into the nucleus'), { col: HEX, size: 17, w: 800, op: sub(p, .84, .96) });
        }
        if (step === 3) {
          Lb(NV[0][0], NV[0][1] - 90, T2('nieuw partikel', 'new particle'), { col: PINK, size: 19, w: 800, op: sub(p, .44, .56) * (1 - sub(p, .8, .86)) });   // boven het partikel, binnen de kern
          Lb(NV[0][0] - 82, NV[0][1] + 6, T2('adenain knipt', 'adenain cuts'), { col: PRO, size: 18, w: 800, anchor: 'end', op: sub(p, .58, .7) * (1 - sub(p, .9, 1)) });
          Lb(NV[0][0], NV[0][1] - 86, T2('nu besmettelijk', 'now infectious'), { col: C.ok, size: 19, w: 800, op: sub(p, .84, .96) });
        }
        if (step === 5) {
          Lb(760, ERY + 128, 'ER', { col: C.mem, size: 22, w: 800 });   // 'Golgi' staat al op het klikbare label bij het Golgi
          Lb(880, ERY - 54, T2('suiker erbij', 'sugar added'), { col: SUG, size: 17, w: 800, anchor: 'start', op: sub(p, .2, .3) * (1 - sub(p, .42, .5)) });
          Lb(NMEM[0] + 58, NMEM[1] + 92, T2('ADP in het kernmembraan', 'ADP in the nuclear membrane'), { col: ADPC, size: 18, w: 800, anchor: 'start', op: sub(p, .82, .96) });
        }
        if (step === 6) {
          Lb(760, 240, T2('de cel scheurt', 'the cell tears'), { col: '#ffb4a2', size: 24, w: 800, op: sub(p, .24, .4) });
          Lb(NMEM[0] + 44, NMEM[1] + 70, 'ADP', { col: ADPC, size: 19, w: 800, anchor: 'start', op: sub(p, .05, .18) });
          Lb(1400, 620, T2('nieuwe virussen buiten', 'new viruses outside'), { col: PINK, size: 22, w: 800, op: sub(p, .74, .9) });
        }
        if (step === 7) Lb(1380, 700, T2('op weg naar een volgende cel', 'on their way to a next cell'), { col: PINK, size: 21, w: 800, op: sub(p, .2, .35) });
        $('ad-lbl').innerHTML = lb;
      },
    };
  },
};
export default SCENE;
