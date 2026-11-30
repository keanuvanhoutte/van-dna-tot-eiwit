import { C, T2, svgOpen, FULL, cam, sub, ease, lerp, f1 } from '../../kit.js';
import { inset3d, withInset, warm3d } from '../../kit3d.js';
import { T } from './_b_kit.js';
import { arrow } from '../repl/_draw.js';
import { DEST, bilayer, at, beadsAt, btn } from './_fate.js';
import { membraanLijn, membraanPts, ptsBoog, ptsLijn, eiwitPad, mitochondrion, ribosoomKlein } from '../../bio.js';

/* één crista: het binnenmembraan plooit als een smalle zak de matrix in (links, buiten het pad van de keten) */
const CRX = 170, CRW = 50, CRL = 230;
const CRP = [...ptsBoog(CRX - CRW - 50, 480, CRX - CRW, 480, CRX - CRW, 530, 8), ...ptsLijn(CRX - CRW, 534, CRX - CRW, 480 + CRL, 12).slice(1),
  ...Array.from({ length: 11 }, (_, i) => [CRX - CRW * Math.cos(Math.PI * (i + 1) / 12), 480 + CRL + CRW * Math.sin(Math.PI * (i + 1) / 12)]),
  ...ptsLijn(CRX + CRW, 480 + CRL, CRX + CRW, 534, 12), ...ptsBoog(CRX + CRW, 530, CRX + CRW, 480, CRX + CRW + 50, 480, 8).slice(1)];
/* poort als twee eiwithelften rond een kanaal (zijaanzicht door het membraan) */
const poort = (x, y, col, h, sd) => [-1, 1].map(k => { const d = eiwitPad(x + k * 40, y, 22, h / 2 + 12, sd + k, .05); return `<path d="${d}" fill="#0b1224"/><path d="${d}" fill="${col}" fill-opacity=".5" stroke="${col}" stroke-width="3"/>`; }).join('');


/*
 * Import in het mitochondrion: een N-terminale presequentie (positief geladen amfipathische helix) leidt het eiwit
 * ontvouwen door de poort van de buitenmembraan (TOM) en die van de binnenmembraan (TIM23). De membraanpotentiaal
 * (binnen negatief) trekt de presequentie naar binnen; MPP knipt ze af; mtHsp70 trekt de rest en helpt vouwen.
 * Stap 2–3: echte menselijke TOM-kerncomplex (PDB 7CP9; Guan et al., Cell Discov 2021; cryo-EM 3,0 Å) in 3D.
 * 7CP9-ketens (RCSB): I, J = TOM40 · G, H = TOM22 · A, B = TOM5 · C, D = TOM6 · E, F = TOM7 (dimeer: twee kanalen).
 * Lokale kopie star gedraaid: membraannormaal = +y (cytosol boven), de twee TOM40-tonnen naast elkaar op de x-as.
 */
const L3 = (nl, en) => ({ nl, en });
const T40 = '#9b7bff', T22 = '#f2c14e', TSM = '#7fdc6a', MITO = '#d9b38c', PRE = DEST.mito,   /* MITO: tekst bij ruimtes en membranen; PRE: adreslabel (zelfde kleur als in sortering) */  HSP = '#5fd3e6', MPP = '#e0708f';
const CART = col => ({ cartoon: { color: col } });
const BASE3 = [{ sel: { chain: ['I', 'J'] }, style: CART(T40) }, { sel: { chain: ['G', 'H'] }, style: CART(T22) }, { sel: { chain: ['A', 'B', 'C', 'D', 'E', 'F'] }, style: CART(TSM) }];
const S3 = {
  2: { spin: .012, focus: [{ sel: { chain: 'I' }, style: CART(T40), label: L3('kanaal 1', 'channel 1') }, { sel: { chain: 'J' }, style: CART(T40), label: L3('kanaal 2', 'channel 2') },
    { sel: { chain: ['G', 'H'] }, style: CART(T22) }, { sel: { chain: ['A', 'B', 'C', 'D', 'E', 'F'] }, style: CART(TSM) }] },
  3: { spin: .008, zoom: { chain: 'I' }, focus: [{ sel: { chain: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'] }, style: { cartoon: { color: '#46506a' } } },
    { sel: { chain: 'I' }, style: CART(T40), label: L3('ton van strengen', 'barrel of strands') }] },
};

/* membranen: buiten (OM) en binnen (IM) */
const OM = 320, IM = 480, MH = 56, TX = 700, IX = 780;
const SP = 28, R = 11, NB = 22, NPRE = 3;
/* pad van de keten (booglengte 0 = in het opgevouwen eiwit in het cytosol) */
const FP = [[430, 175], [TX, 205], [TX, OM + MH / 2 + 10], [IX, IM - MH / 2 - 14], [IX, IM + MH / 2 + 40], [IX - 40, 640], [IX - 160, 690], [IX - 300, 670], [IX - 380, 600], [IX - 330, 540], [IX - 220, 560]];
const ARC = FP.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - FP[i][0], q[1] - FP[i][1]), 0);
const D_IN = 282 + (OM + MH / 2 + 10 - 205) + Math.hypot(IX - TX, IM - MH / 2 - 14 - (OM + MH / 2 + 10)) + (MH + 54) + 20;   // begin net voorbij de binnenmembraan
const FOLD = [IX - 220, 640];                            // waar het eiwit in de matrix opvouwt

/* opgevouwen eiwit (kluwen) met de plus-spiraal vooraan */
function folded(x, y, r, op, helix = 1) {
  if (op <= .01) return '';
  let s = `<g opacity="${f1(op)}"><path d="${eiwitPad(x, y, r, r * .92, 33, .09)}" fill="#0b1224" fill-opacity=".5"/><path d="${eiwitPad(x, y, r, r * .92, 33, .09)}" fill="rgba(127,220,106,.22)" stroke="${C.chain}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M${f1(x - r * .6)},${f1(y)} q${f1(r * .3)},${f1(-r * .5)} ${f1(r * .6)},0 t${f1(r * .6)},0" stroke="${C.chain}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  if (helix > .01) {
    let h = '';
    for (let i = 0; i < 5; i++) h += `<ellipse cx="${f1(x + r + 18 + i * 16)}" cy="${f1(y)}" rx="9" ry="22" fill="none" stroke="${PRE}" stroke-width="5"/>`;
    for (let i = 0; i < 3; i++) h += T(x + r + 26 + i * 26, y - 32, '+', { size: 28, col: '#4f8ff7', w: 800 });
    s += `<g opacity="${f1(op * helix)}">${h}</g>`;
  }
  return s;
}

export default {
  id: 'mito',
  warm() { warm3d('7CP9', 'pdb'); },   // 3D-venster: bestand al ophalen en parsen
  title: { nl: 'Een eiwit glipt uitgerold het mitochondrion in', en: 'A protein slips unfolded into the mitochondrion' },
  scale: { nl: 'schematisch (de echte poort is ≈ 13 nm breed)', en: 'schematic (the real gate is ≈ 13 nm wide)' },
  time: { nl: 'vertraagd (schematisch)', en: 'slowed down (schematic)' },
  org: { nl: 'mens · PDB 7CP9', en: 'human · PDB 7CP9' },
  legend: [[MITO, L3('mitochondrion (ruimtes)', 'mitochondrion (spaces)')], [PRE, L3('adreslabel (plus-spiraal vooraan)', 'address label (positively charged helix at the start)')], [C.chain, L3('eiwitketen', 'protein chain')],
    [T40, L3('poort buiten: TOM40 (kanaal)', 'outer gate: TOM40 (channel)')], ['#c08bff', L3('poort binnen: TIM23', 'inner gate: TIM23')], [T22, L3('TOM22 (ontvanger)', 'TOM22 (receiver)')], [TSM, L3('kleine TOM-eiwitten', 'small TOM proteins')], [MPP, L3('knipenzym (MPP)', 'cutting enzyme (MPP)')], [HSP, L3('helper (mtHsp70)', 'helper (mtHsp70)')]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">Stap 3 en 4 tonen de echte cryo-EM-structuur van de menselijke TOM-poort (Guan et al., <i>Cell Discov</i> 2021): twee tonvormige kanalen naast elkaar. De rest is een schema.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">Steps 3 and 4 show the real cryo-EM structure of the human TOM gate (Guan et al., <i>Cell Discov</i> 2021): two barrel-shaped channels side by side. The rest is a diagram.</p>' },
  simplified: {
    nl: 'Schematisch: de keten telt 22 bolletjes in plaats van honderden aminozuren en het label 3 bolletjes. De ontvangers aan de buitenkant (o.a. Tom20) en de onderdelen van de binnenpoort en de motor zijn niet apart getekend; de 3D-structuur is het kerncomplex zonder Tom20 en Tom70. Getoond is de gewone route naar de binnenste ruimte (matrix); andere mitochondriale eiwitten volgen andere routes.',
    en: 'Schematic: the chain has 22 beads instead of hundreds of amino acids and the label 3 beads. The receivers on the outside (e.g. Tom20) and the parts of the inner gate and motor are not drawn separately; the 3D structure is the core complex without Tom20 and Tom70. Shown is the usual route to the innermost space (matrix); other mitochondrial proteins follow other routes.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: MITO, t: 'mitochondrion', d: { nl: 'De energiecentrale van de cel, met twee membranen.', en: 'The power station of the cell, with two membranes.' },
      p: { nl: 'Mitochondrion: organel met buiten- en binnenmembraan, intermembraanruimte en matrix.', en: 'Mitochondrion: organelle with outer and inner membranes, intermembrane space and matrix.' } },
    { c: C.dna2, t: { nl: 'eigen DNA: 13 eiwitten', en: 'own DNA: 13 proteins' }, d: { nl: 'Het mitochondrion heeft een klein eigen DNA, maar dat maakt maar 13 eiwitten.', en: 'The mitochondrion has a small DNA of its own, but it makes only 13 proteins.' },
      p: { nl: 'Het menselijke mtDNA codeert 13 eiwitten (subeenheden van de ademhalingsketen en ATP-synthase).', en: 'Human mtDNA encodes 13 proteins (subunits of the respiratory chain and ATP synthase).' } },
    { c: C.chain, t: { nl: '> 1000 eiwitten van buiten', en: '> 1000 proteins from outside' }, d: { nl: 'Alle andere eiwitten worden in het celvocht gemaakt en moeten naar binnen gebracht worden.', en: 'All other proteins are made in the cell fluid and have to be brought inside.' },
      p: { nl: 'Meer dan 1000 kerngecodeerde eiwitten worden in het cytosol gesynthetiseerd en post-translationeel geïmporteerd.', en: 'More than 1000 nuclear-encoded proteins are synthesised in the cytosol and imported post-translationally.' } },
    { c: T40, t: { nl: 'De echte poort', en: 'The real gate' }, m: ['mens · PDB 7CP9', 'human · PDB 7CP9', 'kanaal 1', 'channel 1', 'kanaal 2', 'channel 2', 'ton van strengen', 'barrel of strands'], d: { nl: 'De echte 3D-vorm van de buitenste poort van de mens: twee paarse kanalen naast elkaar, elk een ton van rechte strengen.', en: 'The real 3D shape of the human outer gate: two purple channels side by side, each a barrel of straight strands.' },
      p: { nl: 'Cryo-EM-structuur van het menselijke TOM-kerncomplex (PDB 7CP9): een dimeer met twee TOM40-β-tonkanalen.', en: 'Cryo-EM structure of the human TOM core complex (PDB 7CP9): a dimer with two TOM40 β-barrel channels.' } },
    { c: T22, t: 'TOM22', d: { nl: 'De gele ontvanger naast het kanaal: hij herkent het adreslabel.', en: 'The yellow receiver next to the channel: it recognises the address label.' },
      p: { nl: 'TOM22: receptor en organisator van het TOM-complex; bindt presequenties.', en: 'TOM22: receptor and organiser of the TOM complex; binds presequences.' } },
    { c: TSM, t: { nl: 'kleine TOM-eiwitten', en: 'small TOM proteins' }, d: { nl: 'Kleine groene eiwitjes die de poort stevig bij elkaar houden.', en: 'Small green proteins that hold the gate firmly together.' },
      p: { nl: 'TOM5, TOM6 en TOM7: kleine subeenheden die het complex stabiliseren.', en: 'TOM5, TOM6 and TOM7: small subunits that stabilise the complex.' } },
    { c: MITO, t: { nl: 'buitenste membraan', en: 'outer membrane' }, m: ['cytosol', '↑ cytosol', '↓ tussen de', '↓ between the', 'membranen', 'membranes'], d: { nl: 'Het buitenste vlies van het mitochondrion. Daarboven ligt het celvocht, daaronder de ruimte tussen de twee membranen.', en: 'The outer skin of the mitochondrion. Above it is the cell fluid, below it the space between the two membranes.' },
      p: { nl: 'Buitenmembraan, gescheiden van het binnenmembraan door de intermembraanruimte.', en: 'Outer membrane, separated from the inner membrane by the intermembrane space.' } },
    { c: T40, t: { nl: 'TOM: poort buiten', en: 'TOM: outer gate' }, d: { nl: 'De poort in het buitenste membraan. Het eiwit gaat er uitgerold doorheen.', en: 'The gate in the outer membrane. The protein passes through it unfolded.' },
      p: { nl: 'TOM-complex (translocase of the outer membrane) met TOM40 als kanaal.', en: 'TOM complex (translocase of the outer membrane) with TOM40 as the channel.' } },
    { c: MITO, t: { nl: 'binnenste membraan', en: 'inner membrane' }, m: ['plooi (crista)', 'fold (crista)'], d: { nl: 'Het binnenste vlies. Het maakt plooien naar binnen (cristae).', en: 'The inner skin. It forms folds inwards (cristae).' },
      p: { nl: 'Binnenmembraan met cristae; zetel van de ademhalingsketen en de membraanpotentiaal.', en: 'Inner membrane with cristae; site of the respiratory chain and the membrane potential.' } },
    { c: '#c08bff', t: { nl: 'TIM: poort binnen', en: 'TIM: inner gate' }, d: { nl: 'De tweede poort, in het binnenste membraan.', en: 'The second gate, in the inner membrane.' },
      p: { nl: 'TIM23-complex (translocase of the inner membrane) voor eiwitten met een presequentie.', en: 'TIM23 complex (translocase of the inner membrane) for presequence-carrying proteins.' } },
    { c: MITO, t: { nl: 'binnenste ruimte (matrix)', en: 'innermost space (matrix)' }, d: { nl: 'De binnenste ruimte van het mitochondrion, waar het eiwit uiteindelijk opvouwt.', en: 'The innermost space of the mitochondrion, where the protein finally folds.' },
      p: { nl: 'Mitochondriale matrix: bestemming van eiwitten met een N-terminale presequentie.', en: 'Mitochondrial matrix: destination of proteins with an N-terminal presequence.' } },
    { c: C.chain, t: { nl: 'eiwitketen', en: 'protein chain' }, m: ['✓ opgevouwen', '✓ folded'], d: { nl: 'De groene bolletjes: het eiwit, dat uitgerold door beide poorten moet en binnen weer opvouwt.', en: 'The green beads: the protein, which must pass unfolded through both gates and folds again inside.' },
      p: { nl: 'Precursoreiwit; wordt in ontvouwen toestand getransloceerd en vouwt in de matrix.', en: 'Precursor protein; translocated in an unfolded state and folds in the matrix.' } },
    { c: PRE, t: { nl: 'plus-spiraal', en: 'positively charged helix' }, d: { nl: 'Het adreslabel vooraan het eiwit: een spiraaltje met pluslading. Het zegt ‘naar het mitochondrion’.', en: 'The address label at the front of the protein: a small spiral with a plus charge. It says ‘to the mitochondrion’.' },
      p: { nl: 'N-terminale presequentie: amfipathische, positief geladen α-helix die als matrixgerichtingssignaal dient.', en: 'N-terminal presequence: amphipathic, positively charged α-helix serving as a matrix-targeting signal.' } },
    { c: C.danger, t: { nl: 'binnen negatief', en: 'negative inside' }, d: { nl: 'Binnen is het mitochondrion negatief geladen. Dat trekt het plus-label naar binnen.', en: 'Inside, the mitochondrion is negatively charged. That pulls the plus label inwards.' },
      p: { nl: 'Membraanpotentiaal (Δψ, matrixzijde negatief) drijft de elektroforetische import van de presequentie door TIM23.', en: 'Membrane potential (Δψ, matrix side negative) drives electrophoretic import of the presequence through TIM23.' } },
    { c: MPP, t: { nl: 'schaar', en: 'scissors' }, d: { nl: 'Een knipenzym dat het adreslabel eraf knipt zodra het binnen is.', en: 'A cutting enzyme that snips off the address label once it is inside.' },
      p: { nl: 'Mitochondriale processing-peptidase (MPP); verwijdert de presequentie in de matrix.', en: 'Mitochondrial processing peptidase (MPP); removes the presequence in the matrix.' } },
    { c: HSP, t: { nl: 'helper', en: 'helper' }, d: { nl: 'Een helper aan de binnenkant die de rest van het eiwit naar binnen trekt en het helpt vouwen.', en: 'A helper on the inside that pulls the rest of the protein in and helps it fold.' },
      p: { nl: 'mtHsp70: ATP-gedreven importmotor die het precursoreiwit de matrix in trekt en de vouwing ondersteunt.', en: 'mtHsp70: ATP-driven import motor that pulls the precursor into the matrix and assists folding.' } },
  ],
  steps: [
    { dur: 8000, cam: FULL, title: L3('Het mitochondrion maakt zelf maar 13 eiwitten', 'The mitochondrion makes only 13 proteins itself'),
      text: L3('Het eigen DNA van het mitochondrion levert 13 eiwitten. Meer dan 1000 andere komen van buiten.', 'The mitochondrion’s own DNA provides 13 proteins. More than 1000 others come from outside.') },
    { dur: 8000, cam: cam(590, 300, 1110), title: L3('Een plus-spiraal vooraan is het adres', 'A positively charged helix at the start is the address'),
      text: L3('Vooraan zit een spiraaltje met aan één kant plusladingen. Dat is het adres van het mitochondrion.', 'At the start sits a short helix with positive charges on one side. That is the mitochondrion’s address.') },
    { dur: 8500, cam: FULL, title: L3('De poort in de buitenste membraan', 'The gate in the outer membrane'),
      text: L3('Dit is de echte poort van de mens in de buitenste membraan. Ze heeft twee kanalen naast elkaar.', 'This is the real human gate in the outer membrane. It has two channels side by side.') },
    { dur: 8500, cam: FULL, title: L3('Elk kanaal is een smalle ton', 'Each channel is a narrow barrel'),
      text: L3('Elk kanaal is een ton van eiwitstrengen. Er past alleen een uitgerolde keten door.', 'Each channel is a barrel of protein strands. Only an unrolled chain fits through.') },
    { dur: 9000, cam: FULL, title: L3('Uitgerold door twee poorten', 'Unrolled through two gates'),
      text: L3('Het eiwit wordt uitgerold. Het begin schuift door een poort in de buitenste en dan in de binnenste membraan.', 'The protein is unrolled. Its start slides through a gate in the outer and then the inner membrane.') },
    { dur: 8500, cam: cam(IX, IM + 60, 1000), title: L3('De spanning trekt het label naar binnen', 'The voltage pulls the label inside'),
      text: L3('Over de binnenste membraan staat een spanning: binnen negatief. Die trekt het positieve label naar binnen.', 'There is a voltage across the inner membrane: negative inside. It pulls the positive label in.') },
    { dur: 8000, cam: cam(IX - 60, IM + 140, 1000), title: L3('Een schaar knipt het label af', 'A pair of scissors cuts off the label'),
      text: L3('Binnen knipt een enzym het adreslabel eraf. Het label is niet meer nodig.', 'Inside, an enzyme cuts off the address label. The label is no longer needed.') },
    { dur: 9500, cam: FULL, title: L3('Een helper trekt het eiwit binnen en vouwt het op', 'A helper pulls the protein in and folds it'),
      text: L3('Een helper trekt de rest van de keten naar binnen. Daarna helpt hij het eiwit weer op te vouwen.', 'A helper pulls the rest of the chain inside. Then it helps the protein fold up again.') },
  ],
  svg() {
    return svgOpen() + `
    <g id="mi-2d">
      <rect x="-300" y="${OM + MH / 2}" width="2200" height="${IM - OM - MH}" fill="rgba(201,111,83,.06)"/>
      <rect x="-300" y="${IM + MH / 2}" width="2200" height="600" fill="rgba(201,111,83,.12)"/>
      ${bilayer(-300, 1900, OM, { h: MH, gap: [TX - 60, TX + 60] })}
      <path d="M${CRX - CRW},${IM} V${IM + CRL} A${CRW},${CRW} 0 0 0 ${CRX + CRW},${IM + CRL} V${IM}Z" fill="#141a2e"/><path d="M${CRX - CRW},${IM} V${IM + CRL} A${CRW},${CRW} 0 0 0 ${CRX + CRW},${IM + CRL} V${IM}Z" fill="rgba(201,111,83,.06)"/>
      <g>${membraanLijn(-300, 1900, IM, { w: MH, gaten: [[IX - 60, IX + 60], [CRX - CRW - 50, CRX + CRW + 50]] })}${membraanPts(CRP, { w: MH })}</g>
      <g id="mi-ov">${T(CRX + CRW + 40, IM + CRL - 10, T2('plooi (crista)', 'fold (crista)'), { size: 22, anchor: 'start', col: MITO })}
      ${mitochondrion(1420, 196, 130, 62, { n: 5, w: 7 })}${T(1270, 205, T2('mitochondrion', 'mitochondrion'), { size: 22, anchor: 'end', col: MITO })}</g>
      ${T(1590, OM - MH / 2 - 12, T2('buitenste membraan', 'outer membrane'), { size: 24, anchor: 'end', col: MITO })}
      ${T(1590, IM - MH / 2 - 12, T2('binnenste membraan', 'inner membrane'), { size: 24, anchor: 'end', col: MITO })}
      ${T(130, 200, T2('cytosol', 'cytosol'), { size: 28, anchor: 'start', col: C.muted })}
      ${T(860, 790, T2('binnenste ruimte (matrix)', 'innermost space (matrix)'), { size: 26, anchor: 'start', col: MITO })}
      <g id="mi-gates"></g><g id="mi-bg"></g><g id="mi-chain"></g><g id="mi-fx"></g>
    </g>
    <g id="mi-3d" opacity="0">
      <rect x="134" y="124" width="1072" height="622" rx="22" fill="#0b1224" stroke="#2a3550" stroke-width="3"/>
      <rect id="mi-box" x="140" y="130" width="1060" height="610" rx="16" fill="#0b1224"/>
      <g opacity=".5">${bilayer(160, 1180, 440, { h: 120, col: MITO })}<ellipse cx="540" cy="440" rx="80" ry="90" fill="none" stroke="${T40}" stroke-width="14"/><ellipse cx="800" cy="440" rx="80" ry="90" fill="none" stroke="${T40}" stroke-width="14"/></g>
      ${T(670, 660, T2('3D-structuur laden…', 'loading 3D structure…'), { size: 24, col: C.muted, w: 500 })}
      ${T(1230, 360, T2('De echte poort', 'The real gate'), { size: 28, anchor: 'start', w: 700 })}
      ${T(1230, 398, T2('mens · PDB 7CP9', 'human · PDB 7CP9'), { size: 24, anchor: 'start', col: C.muted, w: 500 })}
      ${T(1230, 190, T2('↑ cytosol', '↑ cytosol'), { size: 26, anchor: 'start', col: C.muted })}
      ${T(1230, 710, T2('↓ tussen de', '↓ between the'), { size: 26, anchor: 'start', col: MITO })}${T(1258, 742, T2('membranen', 'membranes'), { size: 26, anchor: 'start', col: MITO })}
    </g>
    <g id="mi-nav">${btn('sortering', 40, 330, T2('↑ overzicht adreslabels', '↑ address labels overview'), C.ok)}
    ${btn('perox', 1190, 370, T2('volgende: peroxisoom →', 'next: peroxisome →'), DEST.perox)}</g>
    </svg>`;
  },
  init(svg, api) {
    const $ = id => svg.getElementById(id);
    const v3 = inset3d(svg, { pdb: '7CP9', format: 'pdb', box: 'mi-box', base: BASE3, steps: S3, off: !api?.node });
    return withInset({
      update(t, s) {
        const { step, p } = s;
        const op3 = v3.update(s);
        $('mi-3d').setAttribute('opacity', f1(op3));
        $('mi-2d').setAttribute('opacity', f1(1 - op3));
        $('mi-ov').setAttribute('opacity', [1, 5, 6].includes(step) ? 0 : 1);
        $('mi-nav').setAttribute('display', [1, 5, 6].includes(step) ? 'none' : 'inline');   // knoppen zoomen anders mee (te groot, uit beeld)   // overzicht en plooi-label alleen in het volle beeld
        const ph = (i, a, b) => step > i ? 1 : step < i ? 0 : ease(sub(p, a, b));
        const kHel = ph(1, .1, .45), kUnf = ph(4, .05, .9), kPull = ph(5, .15, .8), kCut = ph(6, .1, .45), kAway = ph(6, .5, .95), kIn = ph(7, .05, .55), kFold = ph(7, .6, .95);
        // poorten (2D)
        const gate = (x, y, col, lab, side) => poort(x, y, col, MH, x) + T(x - 70, y === OM ? y + MH / 2 + 34 : y - MH / 2 - 16, lab, { size: 24, col, anchor: 'end' });
        $('mi-gates').innerHTML = gate(TX, OM, T40, T2('TOM: poort buiten', 'TOM: outer gate')) + gate(IX, IM, '#c08bff', T2('TIM: poort binnen', 'TIM: inner gate'));
        // achtergrond van stap 0: eigen DNA in de matrix, eiwitten van buiten
        const k0 = step === 0 ? 1 : step === 1 ? 1 - ease(sub(p, 0, .3)) : 0;
        let bg = '';
        if (k0 > .01) {
          bg += `<g opacity="${f1(k0)}"><circle cx="1180" cy="680" r="46" fill="none" stroke="${C.dna}" stroke-width="7"/>${ribosoomKlein(1100, 610, { s: 1.6, rot: 180 })}${ribosoomKlein(1150, 600, { s: 1.6, rot: 200 })}` + T(1180, 692, '13', { size: 32, col: C.text, w: 800 }) +
            T(1250, 690, T2('eigen DNA: 13 eiwitten', 'own DNA: 13 proteins'), { size: 26, anchor: 'start', col: C.dna2 });
          for (let i = 0; i < 6; i++) bg += `<path d="${eiwitPad(680 + i * 72, 150 + (i % 2) * 40, 21, 18, 40 + i, .1)}" fill="rgba(127,220,106,.25)" stroke="${C.chain}" stroke-width="3"/>`;
          bg += T(900, 250, T2('> 1000 eiwitten van buiten', '> 1000 proteins from outside'), { size: 26, col: C.chain }) + arrow(900, 270, 900, OM - 40, C.chain, 4) + '</g>';
        }
        // + en − over de binnenmembraan (stap 5 en later)
        const kV = ph(5, .05, .3);
        if (kV > .01) {
          for (let i = 0; i < 6; i++) bg += T(IX + 120 + i * 70, IM - MH / 2 - 14, '+', { size: 30, col: '#4f8ff7', w: 800, op: kV }) + T(IX + 120 + i * 70, IM + MH / 2 + 34, '−', { size: 34, col: C.danger, w: 800, op: kV });
          bg += T(IX + 300, IM + MH / 2 + 80, T2('binnen negatief', 'negative inside'), { size: 26, col: C.danger, op: kV });
        }
        $('mi-bg').innerHTML = bg;
        // keten: Lpush = hoe ver het begin langs het pad is
        let Lpush = step < 4 ? 0 : lerp(0, D_IN, kUnf) + 90 * kPull + (NB * SP) * kIn;
        let ch = '', fx = '';
        const nIn = Math.max(0, Math.min(NB, Math.floor(Lpush / SP) + 1));    // bolletjes al uit het kluwen
        if (step >= 4 || step === 3) {
          const P = [], cols = [];
          for (let k = 0; k < nIn; k++) {
            let q = at(FP, Lpush - k * SP);
            if (kFold > 0 && k >= NPRE) { const a = k * 2.1, rr = 16 + (k % 4) * 9; q = [lerp(q[0], FOLD[0] + Math.cos(a) * rr, kFold), lerp(q[1], FOLD[1] + Math.sin(a) * rr, kFold)]; }
            P.push(q); cols.push(k < NPRE ? PRE : C.chain);
          }
          // het label wordt afgeknipt en drijft weg
          const pre = P.slice(0, NPRE), rest = P.slice(NPRE);
          if (rest.length) ch += beadsAt(rest, () => C.chain, R);
          if (pre.length) {
            const off = [lerp(0, 46, kAway), lerp(0, 40, kAway)];   // het afgeknipte label blijft net naast de keten liggen
            const preP = pre.map(q => [q[0] + off[0] * (kCut > .99 ? 1 : 0), q[1] + off[1] * (kCut > .99 ? 1 : 0)]);
            if (kCut < .99 && rest.length) ch += `<line x1="${f1(pre[pre.length - 1][0])}" y1="${f1(pre[pre.length - 1][1])}" x2="${f1(rest[0][0])}" y2="${f1(rest[0][1])}" stroke="${C.chain}" stroke-width="5"/>`;
            ch += beadsAt(preP, () => PRE, R, (1 - kAway * .45) * (1 - ph(7, 0, .3)), PRE);   // het losse label verdwijnt (wordt afgebroken)
          }
          // wat nog in het cytosol als kluwen zit
          const left = NB - nIn;
          if (left > 0) ch += folded(FP[0][0], FP[0][1], 22 + left * 1.6, 1, 0);
        }
        if (step <= 3) ch += folded(FP[0][0], FP[0][1], 22 + NB * 1.6, step === 0 ? 0 : 1, kHel) + (step === 1 ? T(FP[0][0] + 120, FP[0][1] + 92, T2('plus-spiraal', 'positively charged helix'), { size: 26, col: PRE, op: ease(sub(p, .4, .7)) }) : '');
        // knipenzym (stap 6) en helper (stap 7)
        if (step === 6 || (step === 7 && p < .2)) {
          const o = step === 6 ? ease(sub(p, 0, .15)) : 1 - ease(sub(p, 0, .2));
          const q = at(FP, Lpush - NPRE * SP + SP / 2);
          // MPP ligt OP de keten, met zijn rechterrand over het knippunt (overgang label → rest van de keten)
          fx += `<g opacity="${f1(o)}"><path d="${eiwitPad(q[0] - 38, q[1] + 6, 54, 32, 77, .08)}" fill="#0b1224" fill-opacity=".35"/><path d="${eiwitPad(q[0] - 38, q[1] + 6, 54, 32, 77, .08)}" fill="${MPP}" fill-opacity=".3" stroke="${MPP}" stroke-width="3"/>` + T(q[0] - 50, q[1] + 14, T2('schaar', 'scissors'), { size: 22 }) + '</g>' +
            (kCut > .5 ? T(q[0] + 10, q[1] - 26, '✂', { size: 34, op: o * (1 - kAway) }) : '');
        }
        if (step === 7) {
          const o = ease(sub(p, .05, .25));
          // helper (mtHsp70) zit eerst via Tim44 vast aan de binnenkant van TIM23 en trekt daar de keten binnen (Wiedemann & Pfanner 2017)
          // stap 8: op de keten die nog door TIM loopt, tegen de matrixkant van TIM; daarna schuift hij mee naar het vouwende eiwit
          const kH = ease(sub(p, .3, .5)), hx = lerp(IX + 40, FOLD[0] + 110, kH), hy = lerp(IM + MH / 2 + 30, FOLD[1], kH);   // volgt het einde van de keten zodra die binnen is
          fx += `<g opacity="${f1(o)}"><path d="${eiwitPad(hx, hy, 60, 36, 78, .08)}" fill="#0b1224" fill-opacity=".5"/><path d="${eiwitPad(hx, hy, 60, 36, 78, .08)}" fill="${HSP}" fill-opacity=".3" stroke="${HSP}" stroke-width="3"/>` + T(hx, hy + 8, T2('helper', 'helper'), { size: 22 }) + '</g>';
          fx += T(FOLD[0], FOLD[1] + 110, T2('✓ opgevouwen', '✓ folded'), { size: 26, col: C.ok, op: ease(sub(p, .85, 1)) });
        }
        if (step === 5) fx += arrow(IX + 70, IM - 20, IX + 70, IM + 110, '#4f8ff7', 5, ease(sub(p, .2, .5)));
        $('mi-chain').innerHTML = ch; $('mi-fx').innerHTML = fx;
      },
      destroy() { v3.destroy(); },
    }, v3);
  },
};
