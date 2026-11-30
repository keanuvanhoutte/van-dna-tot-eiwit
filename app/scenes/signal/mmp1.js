import { C, T2, svgOpen, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { T, smooth, arrowDefs, arr, panel, spark, tag } from '../prot/_b_kit.js';
import { eiwit, membraanPts, ptsLijn, blaasje, cisterne, ribosoomKlein, kernEnvelop, polII } from '../../bio.js';

/*
 * Verhaallijn 2, slothoofdstuk "mmp1" (28-11-2026): MMP-1, een doelgen van AP-1 (c-Fos/c-Jun), verlaat de cel en knipt collageen.
 * Links de cel (kern, ER, Golgi), plasmamembraan verticaal op x = MX, rechts de extracellulaire matrix met collageen.
 * Bronnen: UniProt P03956 (signaalpeptide 1–19, propeptide 20–99, cysteïneschakelaar 90–97 met Cys92 op het zink, hemopexine 275–466,
 * knip op ≈ ¾ van de collageenhelix, Gly775–Ile776 in α1(I); C-terminaal domein bindt TIMP);
 * Vincenti & Brinckerhoff 2002 (PMC128926: AP-1-plaats ≈ −70 (TGAG/CTCA), TATA ≈ −30, latente proform, MMP-3 activeert MMP-1, collageen I/II/III);
 * UniProt P02452 (collageen I = twee α1(I) + één α2(I)).
 */
const MX = 760;                                   // plasmamembraan
const DY = 262, TRE = [196, 246], TATA = [264, 292], TSS = 312;
const FOS = '#ff7eb6', JUN = '#4fd1c5', SIG = '#5fd3e6', PRO = '#e7c06a', CAT = C.prot, HPX = C.prot2, ZN = '#9fe3ff', MMP3 = '#e06c8f', TIMP = '#ff9f6b';
const COL1 = '#f2dca8', COL2 = '#d9a86c';
const HY = 728, H0 = 800, H1 = 1560, CUT = H0 + .75 * (H1 - H0);   // collageen: N-uiteinde links, knip op ¾
const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });
const POS4 = [1000, 470], POS6 = [CUT + 4, HY - 76];  // plaats van MMP-1 (midden) in stap 4–5 en bij het collageen (daar 90° gedraaid: zink op de knipplek)

/* DNA in de kern: twee strengen */
const dna = (x0, x1, y) => `<path d="M${x0},${y - 7} L${x1},${y - 7}" stroke="${C.dna}" stroke-width="6"/><path d="M${x0},${y + 7} L${x1},${y + 7}" stroke="${C.dna2}" stroke-width="6"/>` +
  Array.from({ length: Math.floor((x1 - x0) / 12) }, (_, i) => `M${x0 + 6 + i * 12},${y - 5}L${x0 + 6 + i * 12},${y + 5}`).reduce((a, d) => a + d, '<path d="') + '" stroke="#6f86b8" stroke-width="3" opacity=".6"/>';

/* collageen: drie in elkaar gedraaide ketens van xa tot xb; fray = uiteinden die na de knip wat openrafelen (0..1) */
function helix(xa, xb, y, { op = 1, fray = [0, 0], w = 5 } = {}) {
  if (op <= .01 || xb - xa < 4) return '';
  let o = `<g opacity="${f1(op)}">`;
  [[0, COL1], [2.09, COL1], [4.19, COL2]].forEach(([ph, col]) => {
    const pts = [];
    for (let x = xa; x <= xb + .1; x += 6) {
      const ea = clamp(1 - (x - xa) / 60) * fray[0], eb = clamp(1 - (xb - x) / 60) * fray[1], amp = 9 + 14 * Math.max(ea, eb);
      pts.push([x, y + Math.sin(x / 15 + ph) * amp + (ph - 2.09) * 3 * Math.max(ea, eb)]);
    }
    o += `<path d="${smooth(pts)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  });
  return o + '</g>';
}

/* MMP-1: katalytisch domein (met zink in de spleet) + scharnier + hemopexinedomein (propeller met 4 bladen);
 * pro = 1: het propeptide zit met zijn cysteïne op het zink (slot dicht); off = [dx, dy, op] van het losgeknipte propeptide; act = gloed rond het zink */
function mmp(cx, cy, sc = 1, { pro = 1, off = [0, 0, 1], act = 0, op = 1, sig = 0 } = {}) {
  if (op <= .01) return '';
  const X = v => cx + v * sc, Y = v => cy + v * sc;
  let o = `<g opacity="${f1(op)}">`;
  /* hemopexinedomein: vier bladen rond een as */
  const hx = X(78), hy = Y(26), hr = 40 * sc;
  o += `<path d="M${f1(X(10))},${f1(Y(16))} Q${f1(X(30))},${f1(Y(38))} ${f1(X(52))},${f1(Y(22))}" stroke="${C.muted}" stroke-width="${f1(5 * sc)}" fill="none"/>`;
  o += `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(hr)}" fill="#0b1224"/>`;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + .4, bx = hx + Math.cos(a) * hr * .5, by = hy + Math.sin(a) * hr * .5;
    o += `<ellipse cx="${f1(bx)}" cy="${f1(by)}" rx="${f1(hr * .5)}" ry="${f1(hr * .3)}" transform="rotate(${f1(a * 57.3)} ${f1(bx)} ${f1(by)})" fill="${HPX}" fill-opacity=".6" stroke="${HPX}" stroke-width="${f1(2.5 * sc)}"/>`;
  }
  /* katalytisch domein met spleet en zink */
  o += eiwit(X(-38), Y(0), 54 * sc, 46 * sc, CAT, { seed: 11 });
  o += `<ellipse cx="${f1(X(-66))}" cy="${f1(Y(-4))}" rx="${f1(20 * sc)}" ry="${f1(10 * sc)}" fill="#070b16" opacity=".85"/>`;
  if (act > .01) o += `<circle cx="${f1(X(-66))}" cy="${f1(Y(-4))}" r="${f1((14 + 8 * act) * sc)}" fill="${ZN}" opacity="${f1(.25 * act)}"/>`;
  o += `<circle cx="${f1(X(-66))}" cy="${f1(Y(-4))}" r="${f1(8 * sc)}" fill="${ZN}" stroke="#fff" stroke-width="${f1(1.5 * sc)}"/>`;
  /* propeptide (slot) met de cysteïne op het zink */
  if (pro > .01) {
    const [dx, dy, pop] = off, px = X(-104) + dx, py = Y(-46) + dy;
    o += `<g opacity="${f1(pro * pop)}">`;
    o += `<path d="M${f1(px + 14 * sc)},${f1(py + 16 * sc)} L${f1(X(-66) + dx)},${f1(Y(-8) + dy)}" stroke="${PRO}" stroke-width="${f1(5 * sc)}" stroke-linecap="round"/>`;
    o += eiwit(px, py, 28 * sc, 21 * sc, PRO, { seed: 4 });
    o += `<circle cx="${f1(X(-68) + dx)}" cy="${f1(Y(-10) + dy)}" r="${f1(5 * sc)}" fill="#ffe08a" stroke="#7a5a00" stroke-width="${f1(1.2 * sc)}"/>`;
    o += '</g>';
  }
  if (sig > .01) o += `<path d="M${f1(X(-130))},${f1(Y(-50))} l${f1(-26 * sc)},${f1(-8 * sc)}" stroke="${SIG}" stroke-width="${f1(6 * sc)}" stroke-linecap="round" opacity="${f1(sig)}"/>`;
  return o + '</g>';
}

/* domeinbalk (stap 2): x per aminozuur */
const BX0 = 830, BK = 700 / 469, BY = 196, bx = a => BX0 + (a - 1) * BK;
const SEGS = [[1, 19, SIG], [20, 99, PRO], [100, 269, CAT], [270, 274, C.muted], [275, 469, HPX]];

const SCENE = {
  id: 'mmp1',
  title: { nl: 'MMP-1: een eiwit voor buiten', en: 'MMP-1: a protein for outside' },
  scale: { nl: 'niet op schaal (MMP-1 ≈ 5 nm, collageenmolecule ≈ 300 nm lang)', en: 'not to scale (MMP-1 ≈ 5 nm, collagen molecule ≈ 300 nm long)' },
  time: { nl: 'uren na het signaal (MMP-1 is een later gen)', en: 'hours after the signal (MMP-1 is a later gene)' },
  org: { nl: 'mens (MMP1-gen, bv. in fibroblasten)', en: 'human (MMP1 gene, e.g. in fibroblasts)' },
  legend: [[FOS, 'c-Fos'], [JUN, 'c-Jun'], [SIG, { nl: 'signaalpeptide', en: 'signal peptide' }], [PRO, { nl: 'propeptide (slot)', en: 'propeptide (lock)' }],
    [CAT, { nl: 'katalytisch domein', en: 'catalytic domain' }], [HPX, { nl: 'hemopexinedomein', en: 'hemopexin domain' }], [ZN, { nl: 'zinkion', en: 'zinc ion' }],
    [MMP3, 'MMP-3'], [COL1, { nl: 'collageen (3 ketens)', en: 'collagen (3 chains)' }], [TIMP, 'TIMP']],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">3D: pro-MMP-1 PDB <a href="https://www.rcsb.org/structure/1SU3" target="_blank" rel="noopener">1SU3</a>; actief MMP-1 PDB <a href="https://www.rcsb.org/structure/2CLT" target="_blank" rel="noopener">2CLT</a>; MMP-1 op een collageenhelix PDB <a href="https://www.rcsb.org/structure/4AUO" target="_blank" rel="noopener">4AUO</a>.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">3D: pro-MMP-1 PDB <a href="https://www.rcsb.org/structure/1SU3" target="_blank" rel="noopener">1SU3</a>; active MMP-1 PDB <a href="https://www.rcsb.org/structure/2CLT" target="_blank" rel="noopener">2CLT</a>; MMP-1 on a collagen helix PDB <a href="https://www.rcsb.org/structure/4AUO" target="_blank" rel="noopener">4AUO</a>.</p>' },
  simplified: {
    nl: 'Schematisch en niet op schaal: een collageenmolecule is ongeveer 60 keer langer dan MMP-1, en in weefsel liggen de moleculen gebundeld in vezels. De MMP1-promoter heeft meer dan één AP-1-plaats en ook Ets-plaatsen; we tonen enkel de plaats op ≈ −70. Transcriptie, processing, export en translatie zijn samengevat (zie de vorige hoofdstukken). Activatie wordt getoond met MMP-3; ook andere proteasen kunnen het propeptide verwijderen, en MMP-1 kan ook zonder verwijdering actief worden. Calciumionen en de suikerketen zijn weggelaten.',
    en: 'Schematic and not to scale: a collagen molecule is about 60 times longer than MMP-1, and in tissue the molecules are bundled into fibres. The MMP1 promoter has more than one AP-1 site as well as Ets sites; we only show the site at ≈ −70. Transcription, processing, export and translation are summarised (see the previous chapters). Activation is shown with MMP-3; other proteases can also remove the propeptide, and MMP-1 can also become active without removal. Calcium ions and the sugar chain are omitted.' },
  parts: [
    { c: C.dna, t: { nl: 'MMP1-gen', en: 'MMP1 gene' }, m: ['MMP1', 'mRNA', 'Pol II'], d: { nl: 'Het gen in de kern met het bouwplan voor MMP-1.', en: 'The gene in the nucleus holding the building plan for MMP-1.' },
      p: { nl: 'MMP1 (interstitieel collagenase); TATA-box ≈ −30, AP-1-plaats ≈ −70.', en: 'MMP1 (interstitial collagenase); TATA box ≈ −30, AP-1 site ≈ −70.' } },
    { c: FOS, t: 'AP-1', m: ['c-Fos', 'c-Jun', 'c-Fos + c-Jun', 'TGAG/CTCA', '≈ −70'], d: { nl: 'Het paar c-Fos (roze) en c-Jun (blauwgroen). Het gaat op een plekje vlak vóór het gen zitten en zet het aan.', en: 'The pair c-Fos (pink) and c-Jun (blue-green). It sits on a spot just in front of the gene and switches it on.' },
      p: { nl: 'AP-1-dimeer (Fos/Jun) op de AP-1-plaats (TGAG/CTCA) ≈ 70 bp stroomopwaarts.', en: 'AP-1 dimer (Fos/Jun) on the AP-1 site (TGAG/CTCA) ≈ 70 bp upstream.' } },
    { c: '#ffc247', t: 'TATA', m: ['≈ −30'], d: { nl: 'Het startplekje van het gen.', en: 'The starting spot of the gene.' },
      p: { nl: 'TATA-box van de kernpromoter, ≈ 30 bp stroomopwaarts.', en: 'TATA box of the core promoter, ≈ 30 bp upstream.' } },
    { c: SIG, t: { nl: 'signaalpeptide', en: 'signal peptide' }, m: ['1–19'], d: { nl: 'Het adreslabel vooraan (blauw). Het stuurt de keten het ER in en wordt er dan afgeknipt.', en: 'The address label at the front (blue). It sends the chain into the ER and is then cut off.' },
      p: { nl: 'Signaalpeptide, aminozuren 1–19; door signaalpeptidase in het ER verwijderd.', en: 'Signal peptide, residues 1–19; removed by signal peptidase in the ER.' } },
    { c: PRO, t: { nl: 'propeptide', en: 'propeptide' }, m: ['20–99', 'Cys92', 'slot', 'lock'], d: { nl: 'Het gele stukje: een slot. Een bouwsteen ervan (cysteïne) zit op het zink en houdt het enzym uit.', en: 'The yellow piece: a lock. One of its building blocks (cysteine) sits on the zinc and keeps the enzyme off.' },
      p: { nl: 'Propeptide 20–99 met de cysteïneschakelaar (90–97): Cys92 bindt het katalytische zink en houdt het pro-enzym latent.', en: 'Propeptide 20–99 with the cysteine switch (90–97): Cys92 binds the catalytic zinc and keeps the proenzyme latent.' } },
    { c: CAT, t: { nl: 'katalytisch domein', en: 'catalytic domain' }, m: ['100–269'], d: { nl: 'Het deel dat knipt (paars), met een gleuf waarin een zinkatoom zit.', en: 'The part that cuts (purple), with a groove holding a zinc atom.' },
      p: { nl: 'Metalloproteasedomein met het katalytische Zn²⁺ (en Ca²⁺-ionen).', en: 'Metalloprotease domain with the catalytic Zn²⁺ (and Ca²⁺ ions).' } },
    { c: ZN, t: { nl: 'zink', en: 'zinc' }, m: ['Zn²⁺', 'actief', 'active'], d: { nl: 'Het lichtblauwe bolletje in de gleuf. Zonder slot erop kan het enzym knippen.', en: 'The light-blue ball in the groove. With the lock off, the enzyme can cut.' },
      p: { nl: 'Katalytisch Zn²⁺, gecoördineerd door drie histidines; nodig voor de hydrolyse van de peptidebinding.', en: 'Catalytic Zn²⁺, coordinated by three histidines; needed to hydrolyse the peptide bond.' } },
    { c: HPX, t: { nl: 'hemopexinedomein', en: 'hemopexin domain' }, m: ['275–466'], d: { nl: 'De ronde grijper (donkerpaars, vier bladen). Hij helpt het collageen vastpakken.', en: 'The round gripper (dark purple, four blades). It helps grab the collagen.' },
      p: { nl: 'C-terminaal hemopexinedomein (4 bladen): bepaalt mee de substraatspecificiteit en bindt TIMP.', en: 'C-terminal hemopexin domain (4 blades): helps set substrate specificity and binds TIMP.' } },
    { c: MMP3, t: 'MMP-3', d: { nl: 'Een ander knipenzym buiten de cel. Het knipt het slot van MMP-1 af.', en: 'Another cutting enzyme outside the cell. It cuts the lock off MMP-1.' },
      p: { nl: 'Stromelysine-1 (MMP-3), een activator van pro-MMP-1.', en: 'Stromelysin-1 (MMP-3), an activator of pro-MMP-1.' } },
    { c: COL1, t: { nl: 'collageen', en: 'collagen' }, m: ['N', 'C', '¾', '¼', 'Gly–Ile'], d: { nl: 'Drie lange ketens die als een touw in elkaar gedraaid zijn. Het steunweefsel tussen cellen bestaat er grotendeels uit.', en: 'Three long chains twisted together like a rope. The supporting tissue between cells is largely made of it.' },
      p: { nl: 'Collageen type I: triplehelix van twee α1(I)- en één α2(I)-keten; MMP-1 knipt op ≈ ¾ vanaf het N-uiteinde (Gly775–Ile776 in α1(I)).', en: 'Type I collagen: triple helix of two α1(I) chains and one α2(I) chain; MMP-1 cuts at ≈ ¾ from the N-terminus (Gly775–Ile776 in α1(I)).' } },
    { c: TIMP, t: 'TIMP', m: [{ nl: 'rem', en: 'brake' }], d: { nl: 'Een rem-eiwit dat zich op MMP-1 zet, zodat het niet blijft knippen.', en: 'A brake protein that settles onto MMP-1 so it does not keep cutting.' },
      p: { nl: 'Tissue inhibitor of metalloproteinases: bindt MMP-1 en remt het.', en: 'Tissue inhibitor of metalloproteinases: binds MMP-1 and inhibits it.' } },
    { c: C.mem, t: { nl: 'celmembraan', en: 'cell membrane' }, m: [{ nl: 'blaasje', en: 'vesicle' }], d: { nl: 'De rand van de cel. Rechts ervan is het buiten de cel.', en: 'The edge of the cell. To its right is the outside of the cell.' },
      p: { nl: 'Plasmamembraan; MMP-1 verlaat de cel via exocytose.', en: 'Plasma membrane; MMP-1 leaves the cell by exocytosis.' } },
  ],
  steps: [
    ST(7000, FULL, 'Van signaal naar een eiwit voor buiten', 'From signal to a protein for outside',
      'c-Fos en c-Jun zetten het gen MMP1 aan. Het eiwit MMP-1 verlaat de cel en knipt daar collageen.',
      'c-Fos and c-Jun switch on the gene MMP1. The protein MMP-1 leaves the cell and cuts collagen there.'),
    ST(8000, cam(255, 240, 560), 'AP-1 zet het MMP1-gen aan', 'AP-1 switches on the MMP1 gene',
      'c-Fos en c-Jun binden samen (als AP-1) een plekje vlak vóór het gen. Daarna wordt het gen afgelezen.',
      'c-Fos and c-Jun bind together (as AP-1) to a spot just in front of the gene. Then the gene is read.'),
    ST(8500, cam(1180, 200, 860), 'Het bouwplan: vier delen', 'The building plan: four parts',
      'MMP-1 begint met een adreslabel, dan een slot, het knipdeel met zink en een grijper.',
      'MMP-1 starts with an address label, then a lock, the cutting part with zinc and a gripper.'),
    ST(9000, cam(520, 600, 840), 'Via ER en Golgi naar buiten', 'Via the ER and Golgi to the outside',
      'Het adreslabel brengt de keten het ER in en wordt eraf geknipt. Blaasjes brengen MMP-1 via het Golgi naar buiten.',
      'The address label takes the chain into the ER and is cut off. Vesicles carry MMP-1 via the Golgi to the outside.'),
    ST(7500, cam(980, 450, 680), 'Buiten, maar nog op slot', 'Outside, but still locked',
      'MMP-1 komt naar buiten als pro-enzym: het propeptide zit met een cysteïne op het zink. Zo kan het nog niet knippen.',
      'MMP-1 leaves as a proenzyme: the propeptide sits on the zinc with a cysteine. So it cannot cut yet.'),
    ST(8000, cam(980, 450, 680), 'Het slot gaat eraf', 'The lock comes off',
      'Een ander knipenzym, zoals MMP-3, knipt het propeptide weg. Nu ligt het zink vrij: MMP-1 is actief.',
      'Another cutting enzyme, such as MMP-3, cuts the propeptide away. Now the zinc is free: MMP-1 is active.'),
    ST(9000, cam(1180, 690, 820), 'MMP-1 knipt collageen', 'MMP-1 cuts collagen',
      'Collageen is een touw van drie ketens. MMP-1 knipt het op één plek, op ongeveer driekwart van de lengte.',
      'Collagen is a rope of three chains. MMP-1 cuts it at one spot, at about three quarters of its length.'),
    ST(8500, FULL, 'Een rem, en het einde van het verhaal', 'A brake, and the end of the story',
      'Rem-eiwitten (TIMP) houden MMP-1 in toom. Zo leidde een signaal van buiten tot een eiwit dat buiten de cel werkt.',
      'Brake proteins (TIMP) keep MMP-1 in check. So a signal from outside led to a protein that works outside the cell.'),
  ],
  loop: false,
  svg() {
    const nucP = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 6.2832; return [250 + 215 * Math.cos(a), 235 + 150 * Math.sin(a)]; });
    const memP = ptsLijn(MX, -120, MX, 1020, 30);
    let er = '';
    er += cisterne(215, 620, { vert: false, len: 300, dik: 26, buig: -12 }) + cisterne(225, 690, { vert: false, len: 300, dik: 26, buig: -12 });
    [100, 150, 200, 250, 300].forEach((x, i) => { er += ribosoomKlein(x, 596 - (i % 2) * 2, { s: .8 }); });
    let go = '';
    [455, 490, 525, 560].forEach((x, i) => { go += cisterne(x, 640, { len: 210 - i * 14, dik: 20, buig: 26, w: 9 }); });
    return svgOpen(arrowDefs('mm', { m: C.muted, w: '#fff' })) + `
    <rect x="-600" y="-600" width="${MX + 600}" height="2100" fill="url(#gCyto)"/>
    <rect x="${MX}" y="-600" width="2000" height="2100" fill="#0b1326"/>
    <g id="mm-bgcol">${helix(H0 - 40, H1 + 60, 860, { op: .28, w: 4 })}</g>
    <g data-node="srf" data-color="${FOS}" data-label="${T2('← SRE en c-Fos', '← SRE and c-Fos')}">
      ${kernEnvelop(nucP, { closed: true, poriën: [.1, .32, .58, .8] })}
      <ellipse cx="250" cy="235" rx="200" ry="136" fill="url(#gNuc)" opacity=".7"/>
      <circle data-anchor="srf" cx="250" cy="75" r="1" fill="none"/></g>
    <rect x="${TRE[0]}" y="${DY - 16}" width="${TRE[1] - TRE[0]}" height="32" rx="6" fill="${FOS}" fill-opacity=".22" stroke="${FOS}" stroke-width="2"/>
    <rect x="${TATA[0]}" y="${DY - 16}" width="${TATA[1] - TATA[0]}" height="32" rx="6" fill="#ffc247" fill-opacity=".22" stroke="#ffc247" stroke-width="2"/>
    <rect x="${TSS}" y="${DY - 16}" width="120" height="32" rx="6" fill="${C.dna}" fill-opacity=".14" stroke="${C.dna}" stroke-width="2" stroke-dasharray="6 5"/>
    ${dna(60, 440, DY)}
    <path d="M${TSS},${DY - 18} L${TSS},${DY - 40} L${TSS + 20},${DY - 40}" stroke="#fff" stroke-width="4" fill="none" marker-end="url(#mm-w)"/>
    <g data-node="er" data-color="${C.mem}" data-label="${T2('ER', 'ER')}">${er}<circle data-anchor="er" cx="215" cy="562" r="1" fill="none"/></g>
    <g data-node="golgi" data-color="${C.mem}" data-label="${T2('Golgi', 'Golgi')}">${go}<circle data-anchor="golgi" cx="505" cy="515" r="1" fill="none"/></g>
    <g id="mm-mem">${membraanPts(memP, { w: 24 })}</g>
    <g id="mm-col"></g>
    <g id="mm-dyn"></g>
    <g id="mm-panel"></g>
    <g id="mm-lbl"></g>
    </svg>`;
  },
  init(svg, api) {
    const $ = id => svg.getElementById(id);
    return {
      update(t, s) {
        const { step, p } = s;
        /* ---------- toestand ---------- */
        const ap1 = step === 0 ? 0 : step === 1 ? ease(sub(p, .05, .4)) : 1;               // AP-1 landt op de AP-1-plaats
        const rnaK = step < 1 ? 0 : step === 1 ? ease(sub(p, .5, 1)) : 1;
        const exitK = step < 3 ? 0 : step === 3 ? sub(p, 0, 1) : 1;                         // reis door ER en Golgi
        const growK = step < 4 ? 0 : step === 4 ? ease(sub(p, 0, .35)) : 1;                 // van mini (in het blaasje) naar volle grootte
        const m3 = step < 5 ? 0 : step === 5 ? sub(p, 0, 1) : 1;                            // MMP-3 komt, knipt, gaat weg
        const proOn = step < 5 ? 1 : step === 5 ? (p < .45 ? 1 : 1) : 0;
        const proOff = step === 5 ? ease(sub(p, .45, .85)) : 0;
        const act = step < 5 ? 0 : step === 5 ? ease(sub(p, .5, .8)) : 1;
        const moveK = step < 6 ? 0 : step === 6 ? ease(sub(p, 0, .35)) : 1;                 // naar het collageen
        const cutK = step < 6 ? 0 : step === 6 ? ease(sub(p, .45, .8)) : 1;                 // knip en uiteen
        const timpK = step < 7 ? 0 : ease(sub(p, .15, .5));

        /* ---------- collageen ---------- */
        let col = '';
        if (cutK <= .01) col += helix(H0, H1, HY);
        else {
          const g = 22 * cutK;
          col += helix(H0 - g * .4, CUT - 4 - g, HY, { fray: [0, cutK] }) + helix(CUT + 4 + g, H1 + g * .4, HY, { fray: [cutK, 0] });
          if (step === 6) col += spark(CUT, HY, sub(p, .45, .6), ZN);
        }
        $('mm-col').innerHTML = col;

        /* ---------- bewegende delen ---------- */
        let dy = '';
        /* AP-1 op de AP-1-plaats */
        const ax = (TRE[0] + TRE[1]) / 2, ay = lerp(DY - 120, DY - 34, ap1), aop = step === 0 ? 0 : sub(ap1, 0, .3);
        dy += eiwit(ax - 17, ay, 22, 26, FOS, { seed: 21, op: aop }) + eiwit(ax + 17, ay, 22, 26, JUN, { seed: 22, op: aop });
        /* mRNA uit de kern */
        /* Pol II op het gen net na de startvlag; het mRNA groeit eruit (achterkant boven) en blijft in de kern */
        const polK = step < 1 ? 0 : step === 1 ? sub(p, .44, .5) : 1;
        if (polK > .01) dy += polII(TSS + 46, DY, 32, 15, { col: C.prot, gul: 11, hoog: 3.2, vul: .35, achter: .6, uit: 1.2, seed: 33, op: polK });
        if (rnaK > .01) {
          const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * rnaK; pts.push([TSS + 40 + u * 40, DY - 44 - u * 92 + Math.sin(u * 12) * 8 * u]); }
          dy += `<path d="${smooth(pts)}" stroke="${C.rna}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f1(step >= 3 ? .5 : 1)}"/>`;
        }
        /* reis: nieuwe keten in het ER → blaasje → Golgi → blaasje → membraan */
        if (step === 3) {
          const k1 = sub(exitK, 0, .28), k2 = sub(exitK, .3, .52), k3 = sub(exitK, .56, .8), k4 = sub(exitK, .82, 1);
          if (exitK < .3) {
            /* keten groeit door het ER-membraan het lumen in; het signaalpeptide (blauw) wordt afgeknipt */
            const len = ease(sub(k1, 0, .6)), cut = sub(k1, .6, .85);
            const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * len; pts.push([300 + u * 26, 606 + u * 22 + Math.sin(u * 9) * 4]); }
            if (len > .02) dy += `<path d="${smooth(pts)}" stroke="${C.chain}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
            const e = pts[pts.length - 1];
            if (len > .3) dy += `<circle cx="${f1(e[0] + cut * 18)}" cy="${f1(e[1] + 4)}" r="6" fill="${SIG}" opacity="${f1(1 - cut)}"/>`;
          }
          const ves = (x0, y0, x1, y1, k) => { const x = lerp(x0, x1, ease(k)), y = lerp(y0, y1, ease(k)) - Math.sin(k * Math.PI) * 24; return blaasje(x, y, 26, { w: 8 }) + mmp(x + 1, y + 3, .17); };
          if (exitK >= .28 && exitK < .54) dy += ves(380, 604, 438, 620, k2);   // blaasje knopt af aan het ER en gaat naar het Golgi
          if (exitK >= .54 && exitK < .82) dy += ves(585, 630, MX - 28, 600, k3);
          if (exitK >= .8) {
            /* fusie: blaasje gaat op in het membraan, het pro-enzym komt vrij */
            const r = 26 * (1 - ease(k4));
            if (r > 1) dy += blaasje(MX - 28 + 20 * ease(k4), 600, r, { w: 8 });
            dy += mmp(lerp(MX - 27, MX + 60, ease(k4)), 603, lerp(.17, .3, k4));
          }
        }
        /* MMP-1 buiten */
        if (step >= 4) {
          let cx, cy, sc;
          if (step === 4) { cx = lerp(MX + 60, POS4[0], growK); cy = lerp(600, POS4[1], growK); sc = lerp(.3, 1, growK); }
          else { cx = lerp(POS4[0], POS6[0], moveK); cy = lerp(POS4[1], POS6[1], moveK); sc = 1; }
          const rot = step >= 6 ? -90 * moveK : 0;   // bij het collageen draait de spleet met het zink naar het touw
          const one = mmp(cx, cy, sc, { pro: proOn, off: [-60 * proOff, -90 * proOff, 1 - .45 * proOff], act });
          dy += rot ? `<g transform="rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})">${one}</g>` : one;
          /* MMP-3 */
          if (step === 5) {
            const inK = ease(sub(m3, .05, .4)), outK = ease(sub(m3, .7, 1));
            const mx = lerp(1260, POS4[0] - 50, inK) + outK * 260, my = lerp(300, POS4[1] - 82, inK) - outK * 60;   // MMP-3 ligt op de knipplek tussen propeptide en knipdeel
            dy += eiwit(mx, my, 44, 34, MMP3, { seed: 31, op: 1 - outK });
            dy += T(mx, my + 7, 'MMP-3', { size: 20, col: '#fff', w: 800, op: 1 - outK });
            dy += spark(POS4[0] - 82, POS4[1] - 30, sub(m3, .4, .55), MMP3);
          }
          /* TIMP-rem */
          if (timpK > .01) {
            const tx = POS6[0] - 80, ty = lerp(POS6[1] - 150, POS6[1] + 24, timpK);   // TIMP zet zich tegen het knipdeel
            dy += eiwit(tx, ty, 34, 26, TIMP, { seed: 41, op: sub(timpK, 0, .3) });
          }
        }
        $('mm-dyn').innerHTML = dy;

        /* ---------- panelen ---------- */
        let pn = '';
        if (step === 2) {
          const k = sub(p, .05, .3);
          let o = panel(790, 70, 780, 280, { col: CAT, op: 1 });
          o += T(1180, 118, T2('pre-pro-MMP-1 · 469 aminozuren', 'pre-pro-MMP-1 · 469 amino acids'), { size: 28, col: '#fff', w: 800 });
          SEGS.forEach(([a, b, c], i) => {
            const kk = sub(p, .1 + i * .1, .25 + i * .1);
            o += `<rect x="${f1(bx(a))}" y="${BY - 22}" width="${f1(bx(b + 1) - bx(a))}" height="44" rx="${i === 3 ? 2 : 8}" fill="${c}" fill-opacity=".5" stroke="${c}" stroke-width="2.5" opacity="${f1(kk)}"/>`;
          });
          /* Cys92 op het propeptide, zink in het katalytische deel, vier bladen in het hemopexinedomein */
          o += `<circle cx="${f1(bx(92))}" cy="${BY}" r="11" fill="#ffe08a" stroke="#7a5a00" stroke-width="2" opacity="${f1(sub(p, .3, .4))}"/>`;
          o += T(bx(92), BY + 6, 'C', { size: 16, col: '#3a2a00', w: 800, halo: false, op: sub(p, .3, .4) });
          o += `<circle cx="${f1(bx(200))}" cy="${BY}" r="12" fill="${ZN}" stroke="#fff" stroke-width="2" opacity="${f1(sub(p, .4, .5))}"/>`;
          for (let i = 0; i < 4; i++) o += `<path d="M${f1(bx(285 + i * 47))},${BY - 14} q24,14 0,28" stroke="#fff" stroke-width="2.5" fill="none" opacity="${f1(.7 * sub(p, .55, .65))}"/>`;
          const lab = (x, s, n, c, kk, anchor = 'middle') => T(x, BY + 58, s, { size: 22, col: c, w: 800, op: kk, anchor }) + T(x, BY + 86, n, { size: 18, col: C.muted, op: kk, anchor });
          o += T(bx(1) - 4, BY - 36, T2('signaalpeptide', 'signal peptide'), { size: 22, col: SIG, w: 800, anchor: 'start', op: sub(p, .1, .25) }) + T(bx(1) + 178, BY - 36, '1–19', { size: 18, col: C.muted, anchor: 'start', op: sub(p, .1, .25) });
          o += lab(bx(100) - 8, T2('propeptide', 'propeptide'), '20–99 · Cys92', PRO, sub(p, .2, .35), 'end');   // links en rechts van de grens 99|100: vallen niet over elkaar
          o += lab(bx(100) + 8, T2('knipdeel (Zn²⁺)', 'cutting part (Zn²⁺)'), '100–269', '#c9b8ff', sub(p, .3, .45), 'start');
          o += lab(bx(372), T2('hemopexinedomein', 'hemopexin domain'), '275–466', '#b3a6f0', sub(p, .5, .65));
          o += T(1180, 334, T2('N → C', 'N → C'), { size: 18, col: C.muted, op: sub(p, .7, .85) });
          pn += `<g opacity="${f1(k)}">${o}</g>`;
        }
        if (step === 7) {
          const k = sub(p, .35, .6);
          let o = panel(800, 70, 770, 200, { col: C.ok, op: 1 });
          o += T(1185, 112, T2('Verhaal 2 in één zin', 'Story 2 in one line'), { size: 26, col: C.ok, w: 800 });
          const chainL = [['EGF', '#9fe3ff'], ['ERK', '#ffd166'], ['c-Fos + c-Jun', FOS], ['MMP-1', '#c9b8ff'], [T2('collageen geknipt', 'collagen cut'), COL1]];
          const FS = 17, wOf = s => Math.max(40, s.replace(/<[^>]+>/g, '').length * FS * .62 + 22);
          const tot = chainL.reduce((a, [s]) => a + wOf(s), 0) + 30 * (chainL.length - 1);
          let x = 1185 - tot / 2;
          chainL.forEach(([s, c], i) => {
            const kk = sub(p, .4 + i * .08, .5 + i * .08), w = wOf(s);
            o += tag(x + w / 2, 190, s, c, { fs: FS, op: kk, w });
            if (i < chainL.length - 1) o += arr(x + w + 4, 190, x + w + 24, 190, C.muted, 'mm-m', { w: 3, op: kk });
            x += w + 30;
          });
          o += T(1185, 248, T2('van buiten → kern → weer naar buiten', 'outside → nucleus → back outside'), { size: 20, col: C.muted, op: sub(p, .8, .95) });
          pn += `<g opacity="${f1(k)}">${o}</g>`;
        }
        $('mm-panel').innerHTML = pn;

        /* ---------- labels ---------- */
        let lb = '';
        const Lb = (x, y, s, o = {}) => { lb += T(x, y, s, { size: 24, ...o }); };
        if (step === 0 || step === 7) {
          Lb(250, 428, T2('kern', 'nucleus'), { col: '#9db4d8', size: 26, w: 800 });
          Lb(215, 770, 'ER', { col: C.mem, size: 26, w: 800 });
          Lb(505, 800, 'Golgi', { col: C.mem, size: 26, w: 800 });
          Lb(MX + 20, 40, T2('celmembraan', 'cell membrane'), { col: C.mem, size: 22, anchor: 'start' });
          Lb(1180, step === 7 ? 330 : 330, T2('buiten de cel', 'outside the cell'), { col: C.muted, size: 28, w: 800, op: step === 7 ? 1 - sub(p, .3, .4) : 1 });
          Lb(1180, HY + 70, T2('collageen', 'collagen'), { col: COL1, size: 26, w: 800 });
        }
        if (step === 0) {
          const k = sub(p, .2, .8), path = [[330, 330], [300, 560], [470, 560], [MX + 40, 600], [1150, 680]];
          const n = Math.max(2, Math.round(k * 40)), P = [];
          for (let i = 0; i < n; i++) { const u = i / 39 * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j; P.push([lerp(path[j][0], path[j + 1][0], f), lerp(path[j][1], path[j + 1][1], f)]); }
          if (k > .02) lb += `<path d="${smooth(P)}" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="10 9" opacity=".8" marker-end="url(#mm-w)"/>`;
          Lb(1060, 600, 'MMP-1', { col: '#c9b8ff', size: 26, w: 800, op: sub(p, .75, .9) });
        }
        if (step === 1) {
          Lb(ax, ay - 40, 'AP-1', { col: '#fff', size: 18, w: 800, op: sub(p, .3, .45) });
          Lb(ax - 30, ay - 22, 'c-Fos', { col: FOS, size: 12, anchor: 'end', op: sub(p, .3, .45) });
          Lb(ax + 30, ay - 22, 'c-Jun', { col: JUN, size: 12, anchor: 'start', op: sub(p, .3, .45) });
          Lb(ax, DY + 36, 'TGAG/CTCA', { col: FOS, size: 12, font: 'JetBrains Mono', w: 700 });
          Lb(ax, DY + 52, '≈ −70', { col: C.muted, size: 11 });
          Lb((TATA[0] + TATA[1]) / 2, DY + 36, 'TATA', { col: '#ffc247', size: 12, w: 700 });
          Lb((TATA[0] + TATA[1]) / 2, DY + 52, '≈ −30', { col: C.muted, size: 11 });
          Lb(TSS + 60, DY + 36, T2('MMP1-gen', 'MMP1 gene'), { col: C.dna2, size: 14, w: 800 });
          Lb(TSS + 34, DY - 104, 'mRNA', { col: C.rna, size: 14, w: 800, anchor: 'end', op: sub(p, .8, .95) });
          Lb(TSS + 46, DY + 64, 'Pol II', { col: C.prot, size: 12, w: 800, op: sub(p, .48, .56) });
        }
        if (step === 3) {
          Lb(215, 735, T2('ER', 'ER'), { col: C.mem, size: 20, w: 800 });
          Lb(505, 768, 'Golgi', { col: C.mem, size: 20, w: 800 });
          Lb(345, 560, T2('signaalpeptide eraf', 'signal peptide off'), { col: SIG, size: 16, op: sub(p, .15, .25) * (1 - sub(p, .3, .36)) });
          Lb(MX - 16, 420, T2('celmembraan', 'cell membrane'), { col: C.mem, size: 16, anchor: 'end' });
          const k3v = sub(p, .56, .8);
          Lb(lerp(585, MX - 28, ease(k3v)), 562 - Math.sin(k3v * Math.PI) * 24, T2('blaasje', 'vesicle'), { col: '#c9a574', size: 16, w: 700, op: sub(p, .56, .6) * (1 - sub(p, .8, .84)) });
          Lb(MX + 40, 560, 'pro-MMP-1', { col: PRO, size: 16, w: 800, anchor: 'start', op: sub(p, .9, 1) });
        }
        if (step === 4 || step === 5) {
          const [cx, cy] = POS4;
          Lb(cx + 78, cy + 102, T2('grijper', 'gripper'), { col: '#b3a6f0', size: 18, op: step === 4 ? sub(p, .4, .55) : 1 });
          Lb(cx - 40, cy + 72, T2('knipdeel', 'cutting part'), { col: '#c9b8ff', size: 18, op: step === 4 ? sub(p, .4, .55) : 1 });
          Lb(cx - 160, cy + 6, 'Zn²⁺', { col: ZN, size: 18, w: 800, anchor: 'end', op: step === 4 ? sub(p, .5, .65) : 1 });
          lb += `<path d="M${cx - 154},${cy - 1} L${cx - 76},${cy - 4}" stroke="${ZN}" stroke-width="2" opacity="${f1(step === 4 ? sub(p, .5, .65) : 1)}"/>`;
          if (step === 4) {
            Lb(cx - 104, cy - 86, T2('propeptide (slot)', 'propeptide (lock)'), { col: PRO, size: 18, w: 800, op: sub(p, .55, .7) });
            Lb(cx - 160, cy - 30, 'Cys92', { col: '#ffe08a', size: 16, anchor: 'end', op: sub(p, .7, .85) });
            Lb(cx + 40, cy - 70, 'pro-MMP-1', { col: '#fff', size: 20, w: 800, anchor: 'start', op: sub(p, .3, .45) });
          }
          if (step === 5) Lb(cx + 40, cy - 70, T2('actief MMP-1', 'active MMP-1'), { col: ZN, size: 20, w: 800, anchor: 'start', op: sub(p, .7, .85) });
        }
        if (step === 6) {
          const g = 22 * cutK;
          Lb(H0 + 10, HY - 26, 'N', { col: COL1, size: 20, w: 800 });
          Lb(H1 - 6, HY - 26, 'C', { col: COL1, size: 20, w: 800 });
          Lb((H0 + CUT) / 2 - g, HY + 64, T2('¾ van het molecule', '¾ of the molecule'), { col: COL1, size: 20, w: 800, op: sub(p, .75, .9) });
          Lb((CUT + H1) / 2 + g, HY + 64, '¼', { col: COL1, size: 22, w: 800, op: sub(p, .75, .9) });
          Lb(CUT, HY + 46, 'Gly–Ile', { col: C.muted, size: 16, font: 'JetBrains Mono', op: sub(p, .5, .65) });
          Lb(1000, HY - 86, T2('drie ketens', 'three chains'), { col: COL1, size: 18, op: sub(p, .05, .2) * (1 - sub(p, .7, .8)) });
        }
        if (step === 7) {
          Lb(POS6[0] - 96, POS6[1] - 22, T2('TIMP (rem)', 'TIMP (brake)'), { col: TIMP, size: 22, w: 800, op: sub(p, .3, .45) });
        }
        $('mm-lbl').innerHTML = lb;
      },
    };
  },
};
export default SCENE;
