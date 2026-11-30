import { C, T2, svgOpen, FULL, cam, sub, ease, lerp, f1 } from '../../kit.js';
import { T } from './_b_kit.js';
import { DEST, icon, beads, btn, at } from './_fate.js';
import { eiwitPad, membraanPts } from '../../bio.js';
const prot = (x, y, rx, ry, sd, col = C.chain, fo = .25) => { const d = eiwitPad(x, y, rx, ry, sd, .09); return `<path d="${d}" fill="#0b1224" fill-opacity=".5"/><path d="${d}" fill="${col}" fill-opacity="${fo}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`; };

/*
 * Import in het peroxisoom: het label PTS1 (Ser-Lys-Leu, helemaal aan het C-uiteinde) wordt in het cytosol herkend door
 * de receptor PEX5, die het eiwit gevouwen (zelfs als complex) door de membraan brengt en daarna terugkeert.
 * Ziekte: fouten in PEX-genen → Zellweger-spectrum (peroxisomen werken niet; zeer lange vetzuren stapelen op).
 */
const L3 = (nl, en) => ({ nl, en });
const PX = DEST.perox, RECV = '#ffc247', DOCK = C.prot, FA = '#e8c37a';
const PC = [1150, 470], PR = 210, GATE = [PC[0] - PR, PC[1]];
const START = [420, 470], INSIDE = [1130, 530];
/* membraan van het peroxisoom als boog met een opening bij de aanmeerplaats (half = halve breedte van de opening in px) */
const memArc = half => { const g = half / PR, P = []; for (let i = 0; i <= 120; i++) { const a = Math.PI + g + (2 * Math.PI - 2 * g) * i / 120; P.push([PC[0] + PR * Math.cos(a), PC[1] + PR * Math.sin(a)]); } return P; };
/* aanmeerplaats (PEX13/PEX14): twee eiwitten in het membraan die opzij wijken (open = 0 … 1) als er iets doorheen gaat */
const DOCKY = o => 40 + 42 * o;
/* terugweg van de drager: van binnen via de aanmeerplaats terug naar het cytosol (niet door de lipiden) */
const BACK = t => [t, [GATE[0] + 60, GATE[1]], [GATE[0] - 70, GATE[1]], [760, 300]];

/* gevouwen eiwit: twee delen (een complex van twee) met aan één deel de staart S-K-L */
function cargo(x, y, { op = 1, letters = 0, two = true } = {}) {
  if (op <= .01) return '';
  let s = `<g opacity="${f1(op)}">`;
  if (two) s += `${prot(x - 44, y + 6, 38, 36, 21)}<path d="M${f1(x - 66)},${f1(y + 6)} q12,-18 24,0 t24,0" stroke="${C.chain}" stroke-width="4" fill="none"/>`;
  s += `${prot(x + 22, y, 40, 38, 22)}<path d="M${f1(x)},${f1(y)} q12,-18 24,0 t24,0" stroke="${C.chain}" stroke-width="4" fill="none"/>`;
  s += beads(x + 66, y - 4, 4, { sp: 20, r: 8, lab: [{ from: 1, to: 3, col: PX }] });
  if (letters > .01) ['S', 'K', 'L'].forEach((c, i) => { s += T(x + 86 + i * 20, y - 24, c, { size: 22, col: PX, w: 800, op: letters, font: 'JetBrains Mono' }); });
  return s + '</g>';
}
/* drager (receptor): hoefijzervorm die de staart omklemt */
const receptor = (x, y, op = 1) => op <= .01 ? '' : `<g opacity="${f1(op)}"><path d="M${f1(x + 30)},${f1(y - 34)} A40,40 0 1 0 ${f1(x + 30)},${f1(y + 34)}" stroke="${RECV}" stroke-width="16" fill="none" stroke-linecap="round"/></g>`;
const zig = (x, y, n, op = 1, col = FA) => op <= .01 ? '' : `<path d="M${f1(x)},${f1(y)}${Array.from({ length: n }, (_, i) => ` l14,${i % 2 ? -10 : 10}`).join('')}" stroke="${col}" stroke-width="4" fill="none" stroke-linejoin="round" opacity="${f1(op)}"/>`;

export default {
  id: 'perox',
  title: { nl: 'Het peroxisoom neemt eiwitten gevouwen op', en: 'The peroxisome takes up proteins already folded' },
  scale: { nl: 'schematisch', en: 'schematic' },
  time: { nl: 'schematisch', en: 'schematic' },
  org: { nl: 'mens', en: 'human' },
  legend: [[PX, L3('peroxisoom en het label S-K-L', 'peroxisome and the S-K-L label')], [C.chain, L3('gevouwen eiwit (hier een paar van twee)', 'folded protein (here a pair of two)')], [RECV, L3('drager (receptor PEX5)', 'carrier (receptor PEX5)')], [DOCK, L3('aanmeerplaats in het membraan', 'docking site in the membrane')], [FA, L3('zeer lange vetzuren', 'very long fatty acids')]],
  simplified: {
    nl: 'Schematisch en niet op schaal. Hoe de drager precies door het membraan gaat, is nog niet helemaal bekend; hier gaat hij door een opening tussen de eiwitten van de aanmeerplaats, heen en terug. Er bestaat ook een tweede, zeldzamer label (vooraan in het eiwit) met een eigen hulpdrager. De drager wordt voor de terugweg met een klein label (ubiquitine) gemerkt; dat is niet getekend.',
    en: 'Schematic and not to scale. Exactly how the carrier crosses the membrane is not yet fully known; here it passes through an opening between the proteins of the docking site, in and back out. There is also a second, rarer label (at the start of the protein) with its own helper carrier. For the way back the carrier is marked with a small tag (ubiquitin); that is not drawn.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: PX, t: { nl: 'peroxisoom', en: 'peroxisome' }, d: { nl: 'Een klein blaasje met één membraan. Het breekt onder meer zeer lange vetzuren af.', en: 'A small vesicle with one membrane. Among other things it breaks down very long fatty acids.' },
      p: { nl: 'Peroxisoom: organel met één membraan, o.a. voor β-oxidatie van zeer lange vetzuren en afbraak van H₂O₂.', en: 'Peroxisome: single-membrane organelle, among other things for β-oxidation of very long fatty acids and breakdown of H₂O₂.' } },
    { c: C.muted, t: 'cytosol', d: { nl: 'Het celvocht buiten het peroxisoom, waar het eiwit gemaakt wordt.', en: 'The cell fluid outside the peroxisome, where the protein is made.' },
      p: { nl: 'Cytosol; peroxisomale matrixeiwitten worden op vrije ribosomen gesynthetiseerd en post-translationeel geïmporteerd.', en: 'Cytosol; peroxisomal matrix proteins are synthesised on free ribosomes and imported post-translationally.' } },
    { c: FA, t: { nl: 'zeer lange vetzuren', en: 'very long fatty acids' }, m: ['zeer lange vetzuren → korter', 'very long fatty acids → shorter'], d: { nl: 'De gele zigzaglijnen: vetzuren die te lang zijn voor de rest van de cel. Het peroxisoom maakt ze korter.', en: 'The yellow zigzag lines: fatty acids too long for the rest of the cell. The peroxisome makes them shorter.' },
      p: { nl: 'Zeer langketenige vetzuren (VLCFA), ingekort door peroxisomale β-oxidatie.', en: 'Very-long-chain fatty acids (VLCFA), shortened by peroxisomal β-oxidation.' } },
    { c: C.chain, t: { nl: 'gevouwen eiwit', en: 'folded protein' }, m: ['gevouwen erdoor', 'through, folded'], d: { nl: 'Het groene eiwit, hier een paar van twee. Het gaat helemaal gevouwen naar binnen.', en: 'The green protein, here a pair of two. It goes in fully folded.' },
      p: { nl: 'Matrixeiwit; peroxisomale import aanvaardt gevouwen en zelfs oligomere substraten.', en: 'Matrix protein; peroxisomal import accepts folded and even oligomeric substrates.' } },
    { c: PX, t: 'S', m: ['K', 'L'], d: { nl: 'Drie bouwstenen helemaal aan het einde van het eiwit (S, K, L): het adres ‘naar het peroxisoom’.', en: 'Three building blocks at the very end of the protein (S, K, L): the address ‘to the peroxisome’.' },
      p: { nl: 'PTS1: C-terminaal tripeptide Ser-Lys-Leu (of een variant).', en: 'PTS1: C-terminal tripeptide Ser-Lys-Leu (or a variant).' } },
    { c: RECV, t: { nl: 'drager', en: 'carrier' }, m: ['terug', 'back'], d: { nl: 'De gele hoefijzervorm grijpt het adres vast, brengt het eiwit naar binnen en keert daarna terug.', en: 'The yellow horseshoe grabs the address, brings the protein inside and then returns.' },
      p: { nl: 'PEX5: cytosolische receptor die PTS1 bindt, met de cargo de membraan passeert en daarna recycleert (na ubiquitinering).', en: 'PEX5: cytosolic receptor that binds PTS1, crosses the membrane with the cargo and then recycles (after ubiquitination).' } },
    { c: DOCK, t: { nl: 'aanmeerplaats', en: 'docking site' }, d: { nl: 'Twee paarse eiwitten in het membraan die opzij wijken als de drager erdoor gaat.', en: 'Two purple proteins in the membrane that move aside when the carrier passes through.' },
      p: { nl: 'Dockingcomplex PEX13/PEX14 in het peroxisomale membraan; het exacte translocatiemechanisme is nog niet volledig opgehelderd.', en: 'Docking complex PEX13/PEX14 in the peroxisomal membrane; the exact translocation mechanism is not yet fully resolved.' } },
    { c: C.ok, t: { nl: 'ook gevouwen ✓', en: 'folded too ✓' }, m: ['alleen uitgerold', 'only unrolled'], d: { nl: 'Het ER en het mitochondrion laten alleen uitgerolde ketens door; het peroxisoom neemt ook gevouwen eiwitten op.', en: 'The ER and the mitochondrion only let unrolled chains through; the peroxisome also takes up folded proteins.' },
      p: { nl: 'Sec61 en TOM/TIM vereisen ontvouwen substraten, de peroxisomale importmachine niet.', en: 'Sec61 and TOM/TIM require unfolded substrates, the peroxisomal import machinery does not.' } },
    { c: FA, t: { nl: 'zeer lange vetzuren stapelen op', en: 'very long fatty acids pile up' }, d: { nl: 'Werkt een bouwgen van het peroxisoom niet, dan worden de lange vetzuren niet afgebroken en hopen ze op.', en: 'If a gene needed to build peroxisomes fails, the long fatty acids are not broken down and pile up.' },
      p: { nl: 'Zellweger-spectrum: mutaties in PEX-genen verstoren de peroxisoombiogenese, met stapeling van VLCFA.', en: 'Zellweger spectrum: mutations in PEX genes disrupt peroxisome biogenesis, with accumulation of VLCFA.' } },
  ],
  steps: [
    { dur: 7500, cam: FULL, title: L3('Het peroxisoom breekt lange vetzuren af', 'The peroxisome breaks down long fatty acids'),
      text: L3('Een peroxisoom is een klein blaasje met één membraan. Het breekt onder meer zeer lange vetzuren af.', 'A peroxisome is a small vesicle with one membrane. Among other things it breaks down very long fatty acids.') },
    { dur: 7500, cam: cam(830, 470, 1250), title: L3('Drie letters op het einde zijn het adres', 'Three letters at the end are the address'),
      text: L3('Helemaal aan het einde van het eiwit staan drie bouwstenen: S, K en L. Dat is het adres.', 'At the very end of the protein are three building blocks: S, K and L. That is the address.') },
    { dur: 8000, cam: cam(830, 470, 1250), title: L3('Een drager grijpt het label', 'A carrier grabs the label'),
      text: L3('In het cytosol grijpt een drager het label vast. Het eiwit mag dan al opgevouwen zijn.', 'In the cytosol a carrier grabs the label. By then the protein may already be folded.') },
    { dur: 9000, cam: FULL, title: L3('Gevouwen mee naar binnen', 'Taken inside still folded'),
      text: L3('De drager brengt het eiwit door het membraan zonder het uit te rollen. Zelfs een groepje eiwitten samen kan erin.', 'The carrier brings the protein through the membrane without unrolling it. Even a group of proteins together can get in.') },
    { dur: 8000, cam: FULL, title: L3('De drager gaat terug', 'The carrier goes back'),
      text: L3('Binnen laat de drager los. Hij keert terug naar het cytosol voor het volgende eiwit.', 'Inside, the carrier lets go. It returns to the cytosol for the next protein.') },
    { dur: 8500, cam: FULL, title: L3('Anders dan het ER en het mitochondrion', 'Unlike the ER and the mitochondrion'),
      text: L3('Het ER en het mitochondrion laten alleen uitgerolde ketens door. Het peroxisoom neemt ook gevouwen eiwitten op.', 'The ER and the mitochondrion only let unrolled chains through. The peroxisome also takes up folded proteins.') },
    { dur: 9500, cam: FULL, title: L3('Zonder werkende peroxisomen: het Zellweger-spectrum', 'Without working peroxisomes: the Zellweger spectrum'),
      text: L3('Werkt een bouwgen van het peroxisoom niet, dan stapelen zeer lange vetzuren op. Dat kan al bij baby’s ernstig zijn.', 'If a gene needed to build peroxisomes (PEX) fails, very long fatty acids pile up. This can already be severe in babies.') },
  ],
  svg() {
    // één membraan (lipidedubbellaag) rond het lumen; aanmeerplaats (PEX13/PEX14) als eiwitten in het membraan (getekend in update)
    return svgOpen() + `
    <g id="px-org"><circle cx="${PC[0]}" cy="${PC[1]}" r="${PR}" fill="rgba(95,211,230,.07)"/><g id="px-mem"></g></g>
    ${T(PC[0], PC[1] + PR + 50, T2('peroxisoom', 'peroxisome'), { size: 30, col: PX, w: 700 })}
    ${T(80, 820, T2('cytosol', 'cytosol'), { size: 28, anchor: 'start', col: C.muted })}
    <g id="px-in"></g><g id="px-mv"></g><g id="px-fx"></g>
    <g id="px-cmp" opacity="0">
      <rect x="60" y="120" width="660" height="250" rx="20" fill="rgba(13,20,38,.92)" stroke="#2a3550" stroke-width="2"/>
      <g data-node="er" data-nolabel data-color="${DEST.er}">${icon('er', 120, 190, 30)}</g><g data-node="mito" data-nolabel data-color="${DEST.mito}">${icon('mito', 205, 190, 26)}</g>
      ${beads(270, 190, 9, { sp: 22, r: 8 })}${T(500, 199, T2('alleen uitgerold', 'only unrolled'), { size: 26, anchor: 'start' })}
      ${icon('perox', 140, 300, 34)}
      ${prot(300, 300, 34, 32, 23)}${prot(360, 300, 30, 28, 24)}
      ${T(500, 309, T2('ook gevouwen ✓', 'folded too ✓'), { size: 26, anchor: 'start', col: C.ok })}
    </g>
    <g id="px-nav">
    ${btn('sortering', 40, 330, T2('↑ overzicht adreslabels', '↑ address labels overview'), C.ok)}
    ${btn('ubiquitine', 1160, 400, T2('volgende: eiwitten afbreken →', 'next: breaking proteins down →'), '#ffd166')}
    </g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    let oPrev = -1;
    return {
      update(t, s) {
        const { step, p } = s;
        // navigatieknoppen staan bovenaan de volledige figuur: tijdens ingezoomde stappen verbergen (vielen half buiten de bovenrand)
        { const Z = [1, 2], nz = i => Z.includes(i) ? 0 : 1, navOp = lerp(step > 0 ? nz(step - 1) : nz(step), nz(step), ease(sub(p, 0, .25)));
          $('px-nav').setAttribute('opacity', f1(navOp)); }
        const ph = (i, a, b) => step > i ? 1 : step < i ? 0 : ease(sub(p, a, b));
        const kLet = ph(1, .2, .5), kRec = ph(2, .1, .7), kMove = ph(3, .05, .85), kBack = ph(4, .1, .9), kCmp = step === 5 ? ease(sub(p, .05, .3)) : step === 6 ? 1 - ease(sub(p, 0, .2)) : 0;
        const kZw = ph(6, .15, .85);
        // binnenin: enzymen + vetzuren die korter worden (normaal), of opstapelen (Zellweger)
        let inn = '';
        for (let i = 0; i < 3; i++) inn += zig(PC[0] - 70 + (i % 2) * 30, PC[1] - 150 + i * 42, step === 0 ? Math.round(lerp(12, 5, ease(sub(p, .3, .9)))) : 5, 1 - kZw);
        if (step === 0) inn += T(PC[0], PC[1] - PR - 40, T2('zeer lange vetzuren → korter', 'very long fatty acids → shorter'), { size: 26, col: FA, op: ease(sub(p, .2, .45)) });
        if (kZw > .01) {
          for (let i = 0; i < 8; i++) inn += zig(260 + (i % 2) * 230, 500 + Math.floor(i / 2) * 44, 13, kZw);
          inn += T(480, 720, T2('zeer lange vetzuren stapelen op', 'very long fatty acids pile up'), { size: 26, col: FA, op: kZw });
        }
        $('px-in').innerHTML = inn;
        $('px-org').setAttribute('opacity', f1(1 - .65 * kZw));
        // het eiwit en de drager
        let mv = '';
        /* stap 3: naar de aanmeerplaats, er langzaam doorheen (drager vooraan), dan verder naar binnen */
        const k1 = ease(sub(p, .05, .32)), k2 = ease(sub(p, .38, .72)), k3 = ease(sub(p, .74, .9));
        const cx = step === 3 ? (k3 > 0 ? lerp(GATE[0] + 60, INSIDE[0], k3) : k2 > 0 ? lerp(GATE[0] - 120, GATE[0] + 60, k2) : lerp(START[0], GATE[0] - 120, k1)) : lerp(START[0], INSIDE[0], kMove);
        const cy = step === 3 ? lerp(START[1], INSIDE[1], k3) : lerp(START[1], INSIDE[1], kMove);
        const cOp = 1 - kZw;
        mv += cargo(cx, cy, { op: cOp, letters: kLet * (1 - kRec) });
        // drager: komt van boven, klemt de staart, gaat mee naar binnen en daarna via de aanmeerplaats terug
        const tail = [cx + 126, cy - 4];
        let rx = lerp(START[0] + 140, tail[0], kRec), ry = lerp(200, tail[1], kRec);
        if (kBack > 0) { const B = BACK(tail), Lb = B.reduce((a, q, i) => i ? a + Math.hypot(q[0] - B[i - 1][0], q[1] - B[i - 1][1]) : 0, 0); [rx, ry] = at(B, Lb * kBack); }
        // aanmeerplaats gaat open als het eiwit (stap 3) of de drager (stap 4) erdoor gaat
        const win = (k, a, b, c, d) => ease(sub(k, a, b)) * (1 - ease(sub(k, c, d)));
        const open = step === 3 ? win(p, .3, .4, .76, .86) : step === 4 ? win(kBack, .12, .3, .62, .8) : 0;
        if (Math.abs(open - oPrev) > .004) {
          oPrev = open;
          const dy = DOCKY(open);
          $('px-mem').innerHTML = membraanPts(memArc(dy + 24), { w: 24 }) +
            `<path d="${(() => { const P = memArc(dy + 24); return 'M' + P.map(q => { const a = Math.atan2(q[1] - PC[1], q[0] - PC[0]); return `${f1(PC[0] + (PR + 14) * Math.cos(a))},${f1(PC[1] + (PR + 14) * Math.sin(a))}`; }).join(' L'); })()}" stroke="${PX}" stroke-width="2.4" fill="none" opacity=".9"/>` +
            prot(GATE[0] + 2, GATE[1] - dy, 22, 30, 14, DOCK, .45) + prot(GATE[0] + 2, GATE[1] + dy, 22, 30, 13, DOCK, .45);
        }
        mv += receptor(rx, ry, ph(2, 0, .1) * (1 - kZw) * (1 - ph(5, 0, .3)));
        if (step === 2) mv += T(rx + 10, ry - 60, T2('drager', 'carrier'), { size: 26, col: RECV, op: ease(sub(p, .3, .6)) });
        if (step === 4) mv += T(rx - 62, ry + 10, T2('terug', 'back'), { size: 26, col: RECV, anchor: 'end', op: ease(sub(p, .4, .7)) });
        if (step === 3) { const k = ease(sub(p, .85, 1)); mv += T(rx + 10, ry - 60, T2('drager', 'carrier'), { size: 26, col: RECV, op: k }) + T(cx + 20, cy + 75, T2('eiwit', 'protein'), { size: 26, col: C.chain, op: k }) + T(GATE[0] - 45, GATE[1] + 9, T2('aanmeerplaats', 'docking site'), { size: 26, col: DOCK, anchor: 'end', op: k }); }   // laatste beeld: elke vorm een naam
        $('px-mv').innerHTML = mv;
        let fx = '';
        if (step === 3) fx += T(GATE[0] - 60, GATE[1] - 120, T2('gevouwen erdoor', 'through, folded'), { size: 26, col: C.text, anchor: 'end', op: ease(sub(p, .3, .5)) * (1 - ease(sub(p, .85, 1))) });   // links van het membraan, niet erover
        $('px-fx').innerHTML = fx;
        $('px-cmp').setAttribute('opacity', f1(kCmp));
      },
    };
  },
};
