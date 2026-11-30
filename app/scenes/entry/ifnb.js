import { C, T2, svgOpen, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { T, smooth, arrowDefs, arr, panel, spark, tag, sugar, phos } from '../prot/_b_kit.js';
import { eiwit, membraanPts, ptsLijn, blaasje, cisterne, ribosoomKlein, kernEnvelop, polII } from '../../bio.js';
import { capsid, PINK } from './_bits.js';

/*
 * Verhaallijn 1, slothoofdstuk "ifnb" (30-11-2026): de besmette cel merkt het adenovirus-DNA op en stuurt interferon-β naar buiten,
 * dat een buurcel waarschuwt. Links de besmette cel (kern, ER, Golgi), plasmamembraan op x = MX1; midden de ruimte buiten de cellen;
 * rechts een buurcel (membraan op x = MX2) met de IFN-receptor en een eigen kern.
 * Bronnen: Lam, Stein & Falck-Pedersen 2014 (J Virol 88:974) en Lam & Falck-Pedersen 2014 (J Virol 88:14426): cGAS → cGAMP → STING → TBK1 → IRF3 bij adenovirus;
 * Thanos & Maniatis 1995 (Cell 83:1091) en Panne, Maniatis & Harrison 2007 (Cell 129:1111): enhanceosoom van ATF-2/c-Jun, IRF-3/IRF-7 en NF-κB, acht eiwitten op het enhancer;
 * Agalioti et al. 2000 (Cell 103:667): een nucleosoom bedekt TATA en startplaats; acetylering en remodellering schuiven het weg, dan TFIID;
 * UniProt P01574 (187 aa, signaalpeptide 1–21, keten 22–187, zwavelbrug Cys52–Cys162, N-glycaan op Asn101, uitgescheiden; IFNAR2 hoge, IFNAR1 lage affiniteit);
 * Karpusas et al. 1997 (PNAS 94:11813, PDB 1AU1); Thomas et al. 2011 (Cell 146:621, PDB 3SE4): ternair complex IFN–IFNAR1–IFNAR2;
 * Schneider, Chevillotte & Rice 2014 (Annu Rev Immunol 32:513): JAK–STAT, ISGF3 = STAT1 + STAT2 + IRF9 op ISRE, honderden ISG's.
 */
const MX1 = 700, MX2 = 1010;                       // plasmamembraan besmette cel / buurcel
const DY = 262, ENH = [104, 252], TATA = [264, 284], TSS = 300, NUC0 = 300, NUC1 = 402;   // DNA in de kern; nucleosoom schuift van NUC0 naar NUC1
const SIG = '#5fd3e6', IFN = '#ffcf5c', CGAS = '#ff9f6b', STING = '#b39ddb', IRF = '#6ee7a0', NFKB = '#8fb8ff', ATF = '#ffb86b', JUN = '#4fd1c5', CBP = '#c9b8ff';
const TBK = '#dce775', POL = C.prot;   // TBK1 (kinase tussen STING en IRF3), Pol II zoals in genregulatie/enhancer
const R1 = '#b39ddb', R2 = '#80cbc4', JAK = '#ff8a80', ST1 = '#90caf9', ST2 = '#a5d6a7', IRF9 = '#ce93d8', SHIELD = C.ok;
const CAPX = 528, CAPY = 238;                      // adenoviruscapside aan een kernporie
const LEAK = [[540, 268], [566, 300], [548, 334], [580, 362], [566, 396]];   // losgeraakt virus-DNA in het cytosol
const CG = [584, 400], STG = [372, 602];          // cGAS op het DNA, STING op het ER
const R2Y = 528, R1Y = 596, R1Y0 = 676, DOCK = [MX2 - 50, 562];   // receptor op de buurcel
const N2 = [1360, 262], DY2 = 286, ISRE = [1226, 1290];          // kern en DNA van de buurcel
const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });

/* DNA: twee strengen met sporten */
const dna = (x0, x1, y) => `<path d="M${x0},${y - 7} L${x1},${y - 7}" stroke="${C.dna}" stroke-width="6"/><path d="M${x0},${y + 7} L${x1},${y + 7}" stroke="${C.dna2}" stroke-width="6"/>` +
  Array.from({ length: Math.floor((x1 - x0) / 12) }, (_, i) => `M${x0 + 6 + i * 12},${y - 5}L${x0 + 6 + i * 12},${y + 5}`).reduce((a, d) => a + d, '<path d="') + '" stroke="#6f86b8" stroke-width="3" opacity=".6"/>';

/* IFN-β: een bundel helices (afgeronde staafjes) met een suikerketen op één plek */
function ifn(cx, cy, sc = 1, { op = 1, glyc = 1, sig = 0 } = {}) {
  if (op <= .01) return '';
  const X = v => cx + v * sc, Y = v => cy + v * sc;
  let o = `<g opacity="${f1(op)}">`;
  o += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(40 * sc)}" ry="${f1(34 * sc)}" fill="${IFN}" fill-opacity=".14"/>`;
  [[-21, 3, 10], [-7, -3, 10], [7, 2, 10], [21, -4, 10]].forEach(([dx, dy, rot]) => {
    o += `<rect x="${f1(X(dx) - 7 * sc)}" y="${f1(Y(dy) - 26 * sc)}" width="${f1(14 * sc)}" height="${f1(52 * sc)}" rx="${f1(7 * sc)}" fill="${IFN}" fill-opacity=".75" stroke="${IFN}" stroke-width="${f1(2 * sc)}" transform="rotate(${rot} ${f1(X(dx))} ${f1(Y(dy))})"/>`;
  });
  if (glyc > .01) {
    o += `<g opacity="${f1(glyc)}"><path d="M${f1(X(10))},${f1(Y(-26))} L${f1(X(16))},${f1(Y(-44))}" stroke="#9fb0cc" stroke-width="${f1(2.5 * sc)}"/>`;
    o += sugar('GlcNAc', X(16), Y(-50), 7 * sc) + sugar('GlcNAc', X(16), Y(-66), 7 * sc) + sugar('Man', X(9), Y(-82), 7 * sc) + sugar('Man', X(25), Y(-82), 7 * sc) + '</g>';
  }
  if (sig > .01) o += `<path d="M${f1(X(-34))},${f1(Y(20))} l${f1(-26 * sc)},${f1(10 * sc)}" stroke="${SIG}" stroke-width="${f1(6 * sc)}" stroke-linecap="round" opacity="${f1(sig)}"/>`;
  return o + '</g>';
}

/* receptordeel: twee bolletjes buiten, een staafje door het membraan, staart binnen met een JAK-enzym */
function receptor(y, col, { op = 1, act = 0 } = {}) {
  let o = `<g opacity="${f1(op)}">`;
  o += eiwit(MX2 - 52, y, 20, 15, col, { seed: 3 }) + eiwit(MX2 - 22, y, 16, 13, col, { seed: 5 });
  o += `<rect x="${MX2 - 10}" y="${y - 5}" width="40" height="10" rx="4" fill="${col}"/>`;
  o += eiwit(MX2 + 46, y, 17, 13, JAK, { seed: 9 });
  if (act > .01) o += phos(MX2 + 66, y - 14, 8, act);
  return o + '</g>';
}

/* bouwplan (stap 3): x per aminozuur */
const BX0 = 830, BK = 700 / 187, BY = 216, bx = a => BX0 + (a - 1) * BK;
const HEL = [[24, 42], [73, 91], [102, 127], [140, 156], [161, 182]];

const SCENE = {
  id: 'ifnb',
  title: { nl: 'Interferon-β: de cel slaat alarm', en: 'Interferon-β: the cell raises the alarm' },
  scale: { nl: 'niet op schaal: de eiwitten zijn veel kleiner dan getekend', en: 'not to scale: the proteins are much smaller than drawn' },
  time: { nl: 'na de besmetting: eerst alarm in de besmette cel, daarna bescherming van de buren', en: 'after infection: first an alarm in the infected cell, then protection of the neighbours' },
  org: { nl: 'mens (IFNB1-gen; bijna elke cel kan IFN-β maken)', en: 'human (IFNB1 gene; nearly every cell can make IFN-β)' },
  legend: [[PINK, { nl: 'adenovirus / virus-DNA', en: 'adenovirus / viral DNA' }], [CGAS, 'cGAS'], [STING, 'STING'], [IRF, 'IRF3'], [NFKB, 'NF-κB'], [ATF, 'ATF-2 / c-Jun'],
    [SIG, { nl: 'signaalpeptide', en: 'signal peptide' }], [IFN, 'IFN-β'], [R2, 'IFNAR2'], [R1, 'IFNAR1'], [ST1, { nl: 'ISGF3 (STAT1, STAT2, IRF9)', en: 'ISGF3 (STAT1, STAT2, IRF9)' }], [SHIELD, { nl: 'afweereiwitten', en: 'defence proteins' }]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">3D: IFN-β PDB <a href="https://www.rcsb.org/structure/1AU1" target="_blank" rel="noopener">1AU1</a>; een type I-interferon op zijn receptor (IFNAR1 + IFNAR2) PDB <a href="https://www.rcsb.org/structure/3SE4" target="_blank" rel="noopener">3SE4</a>.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">3D: IFN-β PDB <a href="https://www.rcsb.org/structure/1AU1" target="_blank" rel="noopener">1AU1</a>; a type I interferon on its receptor (IFNAR1 + IFNAR2) PDB <a href="https://www.rcsb.org/structure/3SE4" target="_blank" rel="noopener">3SE4</a>.</p>' },
  simplified: {
    nl: 'Schematisch en niet op schaal. Tussen STING en IRF3 zit nog het enzym TBK1, dat IRF3 een fosfaatgroep geeft. In het enhanceosoom binden naast IRF3 ook IRF7 en helpt het eiwit HMG I(Y); we tonen de acht bindende eiwitten als blokjes. De helpers die het klosje wegschuiven (GCN5, CBP, SWI/SNF) en TFIID zijn samengevat, net als transcriptie, export en translatie (zie de vorige hoofdstukken). De receptor wordt getoond met één JAK-enzym per deel.',
    en: 'Schematic and not to scale. Between STING and IRF3 sits the enzyme TBK1, which gives IRF3 a phosphate group. Besides IRF3, IRF7 also binds in the enhanceosome, and the protein HMG I(Y) helps; we show the eight binding proteins as blocks. The helpers that push the spool away (GCN5, CBP, SWI/SNF) and TFIID are summarised, as are transcription, export and translation (see the previous chapters). The receptor is shown with one JAK enzyme per part.' },
  parts: [
    { c: PINK, t: { nl: 'virus-DNA', en: 'viral DNA' }, m: ['adenovirus'], d: { nl: 'Het DNA van het adenovirus (roze). Een stukje is los in de cel geraakt, en dat valt op.', en: 'The DNA of the adenovirus (pink). A bit of it has come loose in the cell, and that gets noticed.' },
      p: { nl: 'Adenovirusgenoom (dsDNA); DNA in het cytosol is een gevaarsignaal voor de cel.', en: 'Adenovirus genome (dsDNA); DNA in the cytosol is a danger signal for the cell.' } },
    { c: CGAS, t: 'cGAS', m: ['cGAMP'], d: { nl: 'Een sensor die DNA herkent op een plek waar geen DNA hoort. Hij maakt dan een klein boodschappermolecule.', en: 'A sensor that recognises DNA in a place where no DNA belongs. It then makes a small messenger molecule.' },
      p: { nl: 'Cyclisch GMP-AMP-synthase: bindt cytosolisch DNA en maakt de tweede boodschapper cGAMP.', en: 'Cyclic GMP-AMP synthase: binds cytosolic DNA and makes the second messenger cGAMP.' } },
    { c: STING, t: 'STING', m: ['TBK1'], d: { nl: 'Een eiwit op het ER. Als de boodschapper erop landt, geeft het het alarm door.', en: 'A protein on the ER. When the messenger lands on it, it passes the alarm on.' },
      p: { nl: 'Stimulator of interferon genes; bindt cGAMP en activeert via TBK1 de transcriptiefactor IRF3.', en: 'Stimulator of interferon genes; binds cGAMP and activates the transcription factor IRF3 via TBK1.' } },
    { c: IRF, t: 'IRF3', d: { nl: 'Het alarmeiwit (groen). Het krijgt een merkje en reist naar de kern.', en: 'The alarm protein (green). It gets a tag and travels to the nucleus.' },
      p: { nl: 'Interferon regulatory factor 3; gefosforyleerd IRF3 gaat naar de kern en bindt het IFN-β-enhancer.', en: 'Interferon regulatory factor 3; phosphorylated IRF3 enters the nucleus and binds the IFN-β enhancer.' } },
    { c: NFKB, t: { nl: 'enhanceosoom', en: 'enhanceosome' }, m: ['NF-κB', 'ATF-2/c-Jun', 'ATF-2 / c-Jun', { nl: '8 eiwitten', en: '8 proteins' }], d: { nl: 'Acht eiwitten die samen op één stukje DNA gaan zitten. Pas als ze er allemaal zijn, gaat het gen aan.', en: 'Eight proteins that sit together on one piece of DNA. Only when they are all there does the gene switch on.' },
      p: { nl: 'IFN-β-enhanceosoom: ATF-2/c-Jun, IRF-3/IRF-7 en NF-κB (p50/p65) binden coöperatief het enhancer en rekruteren coactivatoren.', en: 'IFN-β enhanceosome: ATF-2/c-Jun, IRF-3/IRF-7 and NF-κB (p50/p65) bind the enhancer cooperatively and recruit coactivators.' } },
    { c: C.histone, t: { nl: 'nucleosoom', en: 'nucleosome' }, m: [{ nl: 'klosje', en: 'spool' }, 'Ac'], d: { nl: 'Een eiwitklosje dat het startplekje bedekt. Helpers geven het merkjes en schuiven het weg.', en: 'A protein spool covering the starting spot. Helpers tag it and push it away.' },
      p: { nl: 'Nucleosoom over TATA-box en startplaats; acetylering (GCN5, CBP) en remodellering (SWI/SNF) maken de promoter vrij voor TFIID.', en: 'Nucleosome over the TATA box and start site; acetylation (GCN5, CBP) and remodelling (SWI/SNF) free the promoter for TFIID.' } },
    { c: C.dna, t: { nl: 'IFNB1-gen', en: 'IFNB1 gene' }, m: ['IFNB1', 'TATA', 'mRNA', 'Pol II'], d: { nl: 'Het gen in de kern met het bouwplan voor interferon-β.', en: 'The gene in the nucleus holding the building plan for interferon-β.' },
      p: { nl: 'IFNB1: het enhancer ligt vlak vóór de promoter; een nucleosoom bedekt TATA-box en startplaats tot het gen aangaat.', en: 'IFNB1: the enhancer lies just upstream of the promoter; a nucleosome covers the TATA box and start site until the gene switches on.' } },
    { c: SIG, t: { nl: 'signaalpeptide', en: 'signal peptide' }, m: ['1–21'], d: { nl: 'Het adreslabel vooraan (blauw). Het stuurt de keten het ER in en wordt er afgeknipt.', en: 'The address label at the front (blue). It sends the chain into the ER and is cut off there.' },
      p: { nl: 'Signaalpeptide, aminozuren 1–21; door signaalpeptidase in het ER verwijderd.', en: 'Signal peptide, residues 1–21; removed by signal peptidase in the ER.' } },
    { c: IFN, t: 'IFN-β', m: ['22–187', 'S–S', 'Asn101', { nl: 'suiker', en: 'sugar' }], d: { nl: 'Het alarmeiwit voor buiten (goud): een bundel spiraaltjes met een suikerketen.', en: 'The alarm protein for outside (gold): a bundle of spirals with a sugar chain.' },
      p: { nl: 'Interferon-β, 166 aminozuren na het signaalpeptide; zwavelbrug Cys52–Cys162 en een N-glycaan op Asn101.', en: 'Interferon-β, 166 residues after the signal peptide; disulfide bond Cys52–Cys162 and an N-glycan on Asn101.' } },
    { c: R2, t: { nl: 'IFN-receptor', en: 'IFN receptor' }, m: ['IFNAR1', 'IFNAR2', 'JAK'], d: { nl: 'Twee delen in het membraan van de buurcel. IFN-β trekt ze samen; binnenin worden dan enzymen (JAK) actief.', en: 'Two parts in the membrane of the neighbouring cell. IFN-β pulls them together; inside, enzymes (JAK) then become active.' },
      p: { nl: 'IFNAR2 (hoge affiniteit) en IFNAR1 (lage affiniteit) vormen met IFN een ternair complex; geassocieerde JAK-kinasen starten de JAK–STAT-route.', en: 'IFNAR2 (high affinity) and IFNAR1 (low affinity) form a ternary complex with IFN; associated JAK kinases start the JAK–STAT pathway.' } },
    { c: ST1, t: 'ISGF3', m: ['STAT1', 'STAT2', 'IRF9', 'ISRE'], d: { nl: 'Drie eiwitten die samen naar de kern van de buurcel gaan en daar afweergenen aanzetten.', en: 'Three proteins that go together to the nucleus of the neighbouring cell and switch on defence genes there.' },
      p: { nl: 'ISGF3 = gefosforyleerd STAT1 + STAT2 + IRF9; bindt ISRE-elementen vóór de interferon-gestimuleerde genen (ISG\'s).', en: 'ISGF3 = phosphorylated STAT1 + STAT2 + IRF9; binds ISRE elements upstream of the interferon-stimulated genes (ISGs).' } },
    { c: SHIELD, t: { nl: 'afweereiwitten', en: 'defence proteins' }, m: [{ nl: 'honderden afweergenen', en: 'hundreds of defence genes' }], d: { nl: 'Eiwitten die het een virus moeilijk maken om zich te vermenigvuldigen.', en: 'Proteins that make it hard for a virus to multiply.' },
      p: { nl: 'Producten van honderden ISG\'s, bv. Mx-eiwitten; samen een antivirale toestand.', en: 'Products of hundreds of ISGs, e.g. Mx proteins; together an antiviral state.' } },
    { c: C.mem, t: { nl: 'celmembraan', en: 'cell membrane' }, m: [{ nl: 'blaasje', en: 'vesicle' }], d: { nl: 'De rand van een cel. Tussen de twee randen is het buiten de cellen.', en: 'The edge of a cell. Between the two edges is the outside of the cells.' },
      p: { nl: 'Plasmamembraan; IFN-β verlaat de cel via exocytose.', en: 'Plasma membrane; IFN-β leaves the cell by exocytosis.' } },
  ],
  steps: [
    ST(7000, FULL, 'Een besmette cel slaat alarm', 'An infected cell raises the alarm',
      'De cel merkt het DNA van het virus op. Ze maakt dan interferon-β, een alarmeiwit dat naar buiten gaat en de buren waarschuwt.',
      'The cell notices the DNA of the virus. It then makes interferon-β, an alarm protein that goes outside and warns the neighbours.'),
    ST(9000, cam(400, 400, 960), 'Een sensor vindt vreemd DNA', 'A sensor finds foreign DNA',
      'cGAS herkent losgeraakt virus-DNA in het cytosol. Via een boodschapper en STING gaat het alarmeiwit IRF3 naar de kern.',
      'cGAS recognises loose viral DNA in the cytosol. Via a messenger and STING, the alarm protein IRF3 goes to the nucleus.'),
    ST(9500, cam(250, 250, 560), 'Acht eiwitten zetten het gen aan', 'Eight proteins switch the gene on',
      'IRF3, NF-κB en ATF-2/c-Jun bouwen samen een schakelaar. Helpers schuiven een eiwitklosje weg en het IFNB1-gen wordt afgelezen.',
      'IRF3, NF-κB and ATF-2/c-Jun build a switch together. Helpers push a protein spool away and the IFNB1 gene is read.'),
    ST(8000, cam(1180, 200, 860), 'Het bouwplan: label en alarmeiwit', 'The building plan: label and alarm protein',
      'IFN-β begint met een adreslabel. Daarna volgt het eigenlijke eiwit: vooral helices, met één zwavelbrug en een plek voor suiker.',
      'IFN-β starts with an address label. Then comes the protein itself: mostly helices, with one disulfide bond and a spot for sugar.'),
    ST(9000, cam(450, 600, 840), 'Via ER en Golgi naar buiten', 'Via the ER and Golgi to the outside',
      'Het adreslabel brengt de keten het ER in en wordt eraf geknipt. Er komt een suikerketen op, en blaasjes brengen IFN-β naar buiten.',
      'The address label takes the chain into the ER and is cut off. A sugar chain is added, and vesicles carry IFN-β to the outside.'),
    ST(9000, cam(870, 560, 640), 'De buurcel vangt het signaal', 'The neighbouring cell catches the signal',
      'IFN-β bindt eerst IFNAR2 en dan IFNAR1 op een buurcel. De twee delen komen samen en de JAK-enzymen binnenin worden actief.',
      'IFN-β binds first IFNAR2 and then IFNAR1 on a neighbouring cell. The two parts come together and the JAK enzymes inside become active.'),
    ST(9500, cam(1290, 400, 720), 'De buurcel maakt zich klaar', 'The neighbouring cell gets ready',
      'STAT1, STAT2 en IRF9 vormen samen ISGF3. Dat gaat naar de kern en zet honderden afweergenen aan.',
      'STAT1, STAT2 and IRF9 together form ISGF3. It goes to the nucleus and switches on hundreds of defence genes.'),
    ST(8500, FULL, 'Gewaarschuwd, en het einde van het verhaal', 'Warned, and the end of the story',
      'De buurcel maakt afweereiwitten die virussen hinderen. Zo leidde het virus-DNA tot een eiwit dat de cel verlaat.',
      'The neighbouring cell makes defence proteins that hinder viruses. So the viral DNA led to a protein that leaves the cell.'),
  ],
  loop: false,
  svg() {
    const nucP = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 6.2832; return [250 + 215 * Math.cos(a), 235 + 150 * Math.sin(a)]; });
    const nuc2P = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 6.2832; return [N2[0] + 200 * Math.cos(a), N2[1] + 140 * Math.sin(a)]; });
    let er = '';
    er += cisterne(215, 620, { vert: false, len: 300, dik: 26, buig: -12 }) + cisterne(225, 690, { vert: false, len: 300, dik: 26, buig: -12 });
    [100, 150, 200, 250, 300].forEach((x, i) => { er += ribosoomKlein(x, 596 - (i % 2) * 2, { s: .8 }); });
    let go = '';
    [455, 490, 525, 560].forEach((x, i) => { go += cisterne(x, 640, { len: 210 - i * 14, dik: 20, buig: 26, w: 9 }); });
    return svgOpen(arrowDefs('if', { m: C.muted, w: '#fff' })) + `
    <rect x="-600" y="-600" width="${MX1 + 600}" height="2100" fill="url(#gCyto)"/>
    <rect x="${MX1}" y="-600" width="${MX2 - MX1}" height="2100" fill="#0b1326"/>
    <rect x="${MX2}" y="-600" width="1400" height="2100" fill="url(#gCyto)"/>
    <rect id="if-glow" x="${MX2}" y="-600" width="1400" height="2100" fill="${SHIELD}" opacity="0"/>
    <g data-node="genregulatie" data-color="${IRF}" data-label="${T2('Genregulatie', 'Gene regulation')}">
      ${kernEnvelop(nucP, { closed: true, poriën: [.02, .32, .58, .8] })}
      <ellipse cx="250" cy="235" rx="200" ry="136" fill="url(#gNuc)" opacity=".7"/>
      <circle data-anchor="genregulatie" cx="250" cy="75" r="1" fill="none"/></g>
    <g>${kernEnvelop(nuc2P, { closed: true, poriën: [.25, .5, .75] })}
      <ellipse cx="${N2[0]}" cy="${N2[1]}" rx="186" ry="126" fill="url(#gNuc)" opacity=".7"/></g>
    <rect x="${ENH[0]}" y="${DY - 16}" width="${ENH[1] - ENH[0]}" height="32" rx="6" fill="${IRF}" fill-opacity=".14" stroke="${IRF}" stroke-width="2" stroke-dasharray="6 5"/>
    <rect x="${TATA[0]}" y="${DY - 16}" width="${TATA[1] - TATA[0]}" height="32" rx="6" fill="#ffc247" fill-opacity=".22" stroke="#ffc247" stroke-width="2"/>
    ${dna(60, 440, DY)}
    <rect x="${ISRE[0]}" y="${DY2 - 16}" width="${ISRE[1] - ISRE[0]}" height="32" rx="6" fill="${ST1}" fill-opacity=".18" stroke="${ST1}" stroke-width="2"/>
    ${dna(1196, 1530, DY2)}
    <path d="M${ISRE[1] + 14},${DY2 - 18} L${ISRE[1] + 14},${DY2 - 40} L${ISRE[1] + 34},${DY2 - 40}" stroke="#fff" stroke-width="4" fill="none" marker-end="url(#if-w)"/>
    <g data-node="er" data-color="${C.mem}" data-label="${T2('ER', 'ER')}">${er}<circle data-anchor="er" cx="215" cy="562" r="1" fill="none"/></g>
    <g data-node="golgi" data-color="${C.mem}" data-label="${T2('Golgi', 'Golgi')}">${go}<circle data-anchor="golgi" cx="505" cy="515" r="1" fill="none"/></g>
    <g>${membraanPts(ptsLijn(MX1, -120, MX1, 1020, 30), { w: 24 })}${membraanPts(ptsLijn(MX2, -120, MX2, 1020, 30), { w: 24 })}</g>
    <g id="if-adeno" data-node="adeno" data-color="${PINK}" data-label="${T2('← Adenovirus', '← Adenovirus')}">
      <g transform="translate(${CAPX} ${CAPY})">${capsid(30, { missing: [2, 3] })}</g>
      <path d="${smooth(LEAK)}" stroke="${PINK}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle data-anchor="adeno" cx="${CAPX}" cy="${CAPY - 52}" r="1" fill="none"/></g>
    <g id="if-dyn"></g>
    <g id="if-panel"></g>
    <g id="if-lbl"></g>
    </svg>`;
  },
  init(svg, api) {
    const $ = id => svg.getElementById(id);
    /* de acht eiwitten van het enhanceosoom, van 5′ naar 3′: ATF-2/c-Jun, vier IRF's, NF-κB (p50/p65) */
    const FAC = [[ATF, 116, 1], [JUN, 140, 2], [IRF, 166, 3], [IRF, 188, 4], [IRF, 210, 5], [IRF, 232, 6], [NFKB, 252, 7], [NFKB, 274, 8]];
    return {
      update(t, s) {
        const { step, p } = s;
        /* ---------- toestand ---------- */
        const cg = step < 1 ? 0 : step === 1 ? ease(sub(p, .05, .22)) : 1;               // cGAS op het DNA
        const gamp = step === 1 ? sub(p, .22, .52) : 0;                                    // cGAMP reist naar STING
        const sting = step < 1 ? 0 : step === 1 ? ease(sub(p, .5, .62)) : 1;
        const irfK = step < 1 ? 0 : step === 1 ? ease(sub(p, .62, .95)) : 1;               // IRF3 naar de kern
        const facK = i => step < 2 ? 0 : step === 2 ? ease(sub(p, .04 + i * .035, .16 + i * .035)) : 1;
        const acK = step < 2 ? 0 : step === 2 ? ease(sub(p, .42, .56)) : 1;                // acetylmerkjes
        const slide = step < 2 ? 0 : step === 2 ? ease(sub(p, .58, .74)) : 1;               // nucleosoom schuift weg
        const rnaK = step < 2 ? 0 : step === 2 ? ease(sub(p, .76, 1)) : 1;
        const exitK = step < 4 ? 0 : step === 4 ? sub(p, 0, 1) : 1;
        const flyK = step < 5 ? 0 : step === 5 ? ease(sub(p, .02, .38)) : 1;               // IFN-β naar de buurcel
        const r1K = step < 5 ? 0 : step === 5 ? ease(sub(p, .45, .65)) : 1;                // IFNAR1 schuift aan
        const jakK = step < 5 ? 0 : step === 5 ? ease(sub(p, .68, .85)) : 1;
        const isgK = step < 6 ? 0 : step === 6 ? ease(sub(p, .05, .55)) : 1;               // ISGF3 naar de kern
        const genK = step < 6 ? 0 : step === 6 ? ease(sub(p, .55, .8)) : 1;
        const shK = step < 6 ? 0 : step === 6 ? ease(sub(p, .78, 1)) : 1;

        let dy = '';
        /* ---------- stap 1: cGAS → cGAMP → STING → IRF3 ---------- */
        dy += eiwit(CG[0] + 4, lerp(CG[1] - 70, CG[1], cg), 24, 18, CGAS, { seed: 13, op: step === 0 || step === 4 ? 0 : sub(cg, 0, .3) });
        if (step === 1 && cg > .9) dy += spark(CG[0], CG[1], sub(p, .2, .32), CGAS);
        if (gamp > .01 && gamp < .99) for (let i = 0; i < 4; i++) {
          const k = clamp(gamp * 1.3 - i * .1), x = lerp(CG[0] - 10, STG[0] + 12, ease(k)), y = lerp(CG[1] + 10, STG[1] - 16, ease(k)) - Math.sin(k * Math.PI) * 40;
          if (k > 0 && k < 1) dy += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${CGAS}" stroke="#fff" stroke-width="1.5"/>`;
        }
        dy += eiwit(STG[0], STG[1], 22, 14, STING, { seed: 17 });
        if (sting > .01 && step <= 1) dy += `<circle cx="${STG[0]}" cy="${STG[1]}" r="${f1(22 + 10 * sting)}" fill="${STING}" opacity="${f1(.25 * sting)}"/>`;
        /* TBK1 zit op STING; IRF3 legt aan tegen TBK1, krijgt zijn fosfaat en reist dan langs de getoonde weg naar de kern;
           in stap 2 wordt het één van de vier IRF's op het enhancer */
        if (step === 1 && sting > .01) dy += eiwit(STG[0] + 30, STG[1] - 20, 12, 10, TBK, { seed: 19, op: sting });
        if (step === 1 && p > .56) {
          const path = [[STG[0] + 52, STG[1] - 38], [474, 440], [470, 254], [400, 204], [190, DY - 80]];   // door de kernporie rechts
          const go = ease(sub(p, .7, .95));
          dy += `<path d="${smooth(path)}" stroke="${IRF}" stroke-width="3" fill="none" stroke-dasharray="8 8" opacity="${f1(.6 * sub(p, .66, .72))}" marker-end="url(#if-m)"/>`;
          const u = go * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j;
          const ix = lerp(path[j][0], path[j + 1][0], f), iy = lerp(path[j][1], path[j + 1][1], f);
          dy += eiwit(ix, iy, 13, 16, IRF, { seed: 23, op: sub(p, .56, .62) }) + phos(ix + 12, iy - 14, 6, sub(p, .62, .68));
        }
        /* ---------- stap 2: enhanceosoom, klosje schuift weg, mRNA ---------- */
        FAC.forEach(([col, x, seed], i) => {
          const k = facK(i), from = i === 3 && step >= 2 ? [190, DY - 80] : [x + (i % 2 ? 30 : -30), DY - 150];
          if (k <= .01) return;
          dy += eiwit(lerp(from[0], x, k), lerp(from[1], DY - 30, k), 11, 16, col, { seed, op: i === 3 ? 1 : sub(k, 0, .3) });
        });
        const nx = lerp(NUC0, NUC1, slide);
        dy += `<g><ellipse cx="${f1(nx)}" cy="${DY}" rx="30" ry="34" fill="${C.histone}" fill-opacity=".75" stroke="#c4cad8" stroke-width="2"/>`;
        dy += `<path d="M${f1(nx - 32)},${DY - 4} q32,-46 64,0" stroke="${C.dna}" stroke-width="5" fill="none"/><path d="M${f1(nx - 32)},${DY + 4} q32,46 64,0" stroke="${C.dna}" stroke-width="5" fill="none"/>`;
        for (let i = 0; i < 3; i++) if (acK > .01) dy += `<circle cx="${f1(nx - 18 + i * 18)}" cy="${DY - 44}" r="7" fill="${C.acetyl}" opacity="${f1(acK)}"/>`;
        dy += '</g>';
        if (step === 2) dy += eiwit(196, lerp(DY - 150, DY - 60, ease(sub(p, .34, .46))), 60, 15, CBP, { seed: 29, op: sub(p, .34, .4) });   // coactivator ligt op het enhanceosoom
        /* Pol II op de vrijgekomen startplaats; het mRNA komt eruit (achterkant boven) */
        const polK = step < 2 ? 0 : step === 2 ? sub(p, .72, .78) : 1;
        if (polK > .01) dy += polII(TSS + 26, DY, 30, 14, { col: POL, gul: 11, hoog: 3.2, vul: .35, achter: .6, uit: 1.2, seed: 31, op: polK });
        if (rnaK > .01) {
          const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * rnaK; pts.push([TSS + 20 + u * 70, DY - 38 - u * 95 + Math.sin(u * 12) * 8 * u]); }   // blijft binnen de kern
          dy += `<path d="${smooth(pts)}" stroke="${C.rna}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f1(step >= 4 ? .5 : 1)}"/>`;
        }
        /* ---------- stap 4: ER → Golgi → buiten ---------- */
        if (step === 4) {
          const k1 = sub(exitK, 0, .3), k2 = sub(exitK, .3, .52), k3 = sub(exitK, .56, .8), k4 = sub(exitK, .82, 1);
          if (exitK < .32) {
            const len = ease(sub(k1, 0, .55)), cut = sub(k1, .55, .8), gl = sub(k1, .8, 1);
            const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * len; pts.push([300 + u * 26, 606 + u * 22 + Math.sin(u * 9) * 4]); }
            if (len > .02) dy += `<path d="${smooth(pts)}" stroke="${C.chain}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
            const e = pts[pts.length - 1];
            if (len > .3) dy += `<circle cx="${f1(e[0] + cut * 18)}" cy="${f1(e[1] + 4)}" r="6" fill="${SIG}" opacity="${f1(1 - cut)}"/>`;
            if (gl > .01) dy += sugar('GlcNAc', e[0] - 10, e[1] - 16, 6, gl) + sugar('Man', e[0] - 10, e[1] - 30, 6, gl);
          }
          const ves = (x0, y0, x1, y1, k) => { const x = lerp(x0, x1, ease(k)), y = lerp(y0, y1, ease(k)) - Math.sin(k * Math.PI) * 24; return blaasje(x, y, 24, { w: 8 }) + ifn(x, y + 2, .3, { glyc: 0 }); };
          if (exitK >= .3 && exitK < .54) dy += ves(380, 604, 438, 620, k2);   // blaasje knopt af aan het ER en gaat naar het Golgi
          if (exitK >= .54 && exitK < .82) dy += ves(585, 630, MX1 - 26, 600, k3);
          if (exitK >= .8) {
            const r = 24 * (1 - ease(k4));   // het blaasje versmelt met het membraan en laat IFN-β vrij
            if (r > 1) dy += blaasje(MX1 - 26 + 18 * ease(k4), 600, r, { w: 8 });
            dy += ifn(lerp(MX1 - 22, MX1 + 60, ease(k4)), 600, lerp(.2, .55, k4), { glyc: k4 });
          }
        }
        /* ---------- stap 5–7: IFN-β buiten en op de receptor ---------- */
        if (step >= 5) {
          const fx = lerp(MX1 + 60, DOCK[0], flyK), fy = lerp(600, DOCK[1], flyK) - Math.sin(flyK * Math.PI) * 50;
          dy += ifn(fx, fy, lerp(.55, .7, flyK));
          if (step === 5) dy += spark(DOCK[0] + 20, R2Y + 6, sub(p, .36, .48), IFN) + spark(MX2 + 46, (R2Y + R1Y) / 2, sub(p, .7, .84), JAK);
        }
        dy += receptor(R2Y, R2, { act: jakK });
        dy += receptor(lerp(R1Y0, R1Y, r1K), R1, { act: jakK });
        /* ---------- stap 6: ISGF3 naar de kern van de buurcel, afweergenen, afweereiwitten ---------- */
        if (step >= 6) {
          const path = [[MX2 + 84, 560], [1180, 500], [N2[0] - 40, N2[1] + 150], [N2[0] - 60, N2[1] + 60], [(ISRE[0] + ISRE[1]) / 2, DY2 - 34]];
          const u = isgK * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j;
          const gx = lerp(path[j][0], path[j + 1][0], f), gy = lerp(path[j][1], path[j + 1][1], f);
          const op = 1;
          dy += eiwit(gx - 22, gy, 13, 15, ST1, { seed: 41, op }) + eiwit(gx, gy - 4, 13, 15, ST2, { seed: 43, op }) + eiwit(gx + 22, gy, 12, 13, IRF9, { seed: 47, op });
          dy += phos(gx - 22, gy - 18, 6, op) + phos(gx, gy - 22, 6, op);
        }
        /* afweergenen: Pol II-moleculen na elkaar op het gen, elk met zijn eigen mRNA (hoe verder, hoe langer) */
        if (genK > .01) for (let r = 0; r < 3; r++) {
          const k = clamp(genK * 1.4 - r * .2);
          if (k <= .02) continue;
          const x = ISRE[1] + 62 + r * 68, L = (12 + r * 16) * k;
          const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x - 6 + u * L * .5, DY2 - 34 - u * L + Math.sin(u * 7 + r) * 5 * u]); }
          dy += `<path d="${smooth(pts)}" stroke="${C.rna}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
          dy += polII(x, DY2, 26, 12, { col: POL, gul: 10, hoog: 3.2, vul: .35, achter: .6, uit: 1.2, seed: 61 + r, op: sub(k, 0, .3) });
        }
        if (shK > .01) [[1120, 430], [1210, 470], [1470, 440], [1530, 520], [1100, 610], [1250, 630], [1420, 620], [1540, 640]].forEach(([x, y], i) => {
          dy += eiwit(x, y, 16, 13, SHIELD, { seed: 51 + i, op: sub(shK, i * .08, .3 + i * .08) });
        });
        $('if-glow').setAttribute('opacity', f1(.08 * shK));
        $('if-adeno').setAttribute('opacity', step === 2 || step === 4 ? '0' : '1');   // in deze zoombeelden botst het virus met de rand
        $('if-dyn').innerHTML = dy;

        /* ---------- panelen ---------- */
        let pn = '';
        if (step === 3) {
          const k = sub(p, .05, .3);
          let o = `<rect x="790" y="70" width="780" height="300" rx="18" fill="#0b1326" opacity=".92"/>` + panel(790, 70, 780, 300, { col: IFN, op: 1 });
          o += T(1180, 118, T2('pre-IFN-β · 187 aminozuren', 'pre-IFN-β · 187 amino acids'), { size: 28, col: '#fff', w: 800 });
          o += `<rect x="${f1(bx(1))}" y="${BY - 22}" width="${f1(bx(22) - bx(1))}" height="44" rx="8" fill="${SIG}" fill-opacity=".5" stroke="${SIG}" stroke-width="2.5" opacity="${f1(sub(p, .1, .22))}"/>`;
          o += `<rect x="${f1(bx(22))}" y="${BY - 22}" width="${f1(bx(188) - bx(22))}" height="44" rx="8" fill="${IFN}" fill-opacity=".22" stroke="${IFN}" stroke-width="2.5" opacity="${f1(sub(p, .2, .32))}"/>`;
          HEL.forEach(([a, b], i) => { o += `<rect x="${f1(bx(a))}" y="${BY - 14}" width="${f1(bx(b + 1) - bx(a))}" height="28" rx="12" fill="${IFN}" fill-opacity=".8" opacity="${f1(sub(p, .3 + i * .04, .38 + i * .04))}"/>`; });
          /* zwavelbrug Cys52–Cys162 als boog boven de balk, suiker op Asn101 onder de balk */
          const kS = sub(p, .55, .68), kG = sub(p, .68, .8);
          o += `<path d="M${f1(bx(52))},${BY - 24} C${f1(bx(52))},${BY - 70} ${f1(bx(162))},${BY - 70} ${f1(bx(162))},${BY - 24}" stroke="#ffe08a" stroke-width="3" fill="none" stroke-dasharray="7 5" opacity="${f1(kS)}"/>`;
          o += T((bx(52) + bx(162)) / 2, BY - 62, T2('zwavelbrug', 'disulfide bond'), { size: 18, col: '#ffe08a', w: 800, op: kS });
          o += `<path d="M${f1(bx(101))},${BY + 22} L${f1(bx(101))},${BY + 40}" stroke="#9fb0cc" stroke-width="2.5" opacity="${f1(kG)}"/>` + sugar('GlcNAc', bx(101), BY + 48, 8, kG) + sugar('Man', bx(101), BY + 66, 8, kG);
          o += T(bx(101) - 18, BY + 64, T2('suiker (Asn101)', 'sugar (Asn101)'), { size: 18, col: '#9fb0cc', anchor: 'end', op: kG });
          o += T(bx(1) - 4, BY - 36, T2('signaalpeptide', 'signal peptide'), { size: 20, col: SIG, w: 800, anchor: 'start', op: sub(p, .1, .22) });
          o += T(bx(1), BY + 64, '1–21', { size: 18, col: C.muted, anchor: 'start', op: sub(p, .1, .22) });
          o += T(bx(187), BY + 64, T2('IFN-β · 22–187', 'IFN-β · 22–187'), { size: 22, col: IFN, w: 800, anchor: 'end', op: sub(p, .2, .32) });
          o += T(1180, 338, T2('vijf lange helices (spiraaltjes) · N → C', 'five long helices (spirals) · N → C'), { size: 18, col: C.muted, op: sub(p, .4, .55) });
          pn += `<g opacity="${f1(k)}">${o}</g>`;
        }
        if (step === 7) {
          const k = sub(p, .35, .6);
          let o = panel(620, 712, 870, 166, { col: C.ok, op: 1 });
          o += T(1055, 752, T2('Verhaal 1 in één zin', 'Story 1 in one line'), { size: 26, col: C.ok, w: 800 });
          const chainL = [['adenovirus', PINK], [T2('virus-DNA', 'viral DNA'), PINK], ['IRF3', IRF], ['IFN-β', IFN], [T2('buurcel beschermd', 'neighbour protected'), SHIELD]];
          const FS = 17, wOf = s => Math.max(40, s.replace(/<[^>]+>/g, '').length * FS * .62 + 22);
          const tot = chainL.reduce((a, [s]) => a + wOf(s), 0) + 30 * (chainL.length - 1);
          let x = 1055 - tot / 2;
          chainL.forEach(([s, c], i) => {
            const kk = sub(p, .4 + i * .08, .5 + i * .08), w = wOf(s);
            o += tag(x + w / 2, 806, s, c, { fs: FS, op: kk, w });
            if (i < chainL.length - 1) o += arr(x + w + 4, 806, x + w + 24, 806, C.muted, 'if-m', { w: 3, op: kk });
            x += w + 30;
          });
          o += T(1055, 858, T2('vreemd DNA → kern → een eiwit dat de cel verlaat', 'foreign DNA → nucleus → a protein that leaves the cell'), { size: 19, col: C.muted, op: sub(p, .8, .95) });
          pn += `<g opacity="${f1(k)}">${o}</g>`;
        }
        $('if-panel').innerHTML = pn;

        /* ---------- labels ---------- */
        let lb = '';
        const Lb = (x, y, s, o = {}) => { lb += T(x, y, s, { size: 24, ...o }); };
        if (step === 0 || step === 7) {
          Lb(250, 428, T2('kern', 'nucleus'), { col: '#9db4d8', size: 26, w: 800 });
          Lb(215, 770, 'ER', { col: C.mem, size: 26, w: 800 });
          Lb(505, 800, 'Golgi', { col: C.mem, size: 26, w: 800 });
          Lb(600, 110, T2('besmette cel', 'infected cell'), { col: PINK, size: 26, w: 800 });
          Lb(1095, 100, T2('buurcel', 'neighbour'), { col: SHIELD, size: 26, w: 800 });
          Lb((MX1 + MX2) / 2, 200, T2('buiten de cellen', 'outside the cells'), { col: C.muted, size: 22, w: 800 });
        }
        if (step === 0) {
          const k = sub(p, .2, .8), path = [[560, 360], [330, 330], [300, 560], [470, 560], [MX1 + 40, 600], [DOCK[0] - 10, 570], [1290, 330]];
          const n = Math.max(2, Math.round(k * 50)), P = [];
          for (let i = 0; i < n; i++) { const u = i / 49 * (path.length - 1), j = Math.min(path.length - 2, Math.floor(u)), f = u - j; P.push([lerp(path[j][0], path[j + 1][0], f), lerp(path[j][1], path[j + 1][1], f)]); }
          if (k > .02) lb += `<path d="${smooth(P)}" stroke="#fff" stroke-width="4" fill="none" stroke-dasharray="10 9" opacity=".8" marker-end="url(#if-w)"/>`;
          Lb((MX1 + MX2) / 2, 660, 'IFN-β', { col: IFN, size: 26, w: 800, op: sub(p, .7, .85) });
        }
        if (step === 1) {
          Lb(CG[0] + 40, CG[1] + 8, 'cGAS', { col: CGAS, size: 18, w: 800, anchor: 'start', op: sub(p, .12, .24) });
          Lb(LEAK[1][0] + 22, LEAK[1][1] + 4, T2('virus-DNA', 'viral DNA'), { col: PINK, size: 16, w: 800, anchor: 'start', op: sub(p, 0, .1) * (1 - sub(p, .2, .3)) });
          Lb(500, 520, 'cGAMP', { col: CGAS, size: 16, op: sub(p, .25, .32) * (1 - sub(p, .5, .56)) });
          Lb(STG[0] - 30, STG[1] - 28, 'STING', { col: STING, size: 18, w: 800, anchor: 'end', op: sub(p, .5, .6) });
          Lb(215, 735, 'ER', { col: C.mem, size: 18, w: 800 });
          Lb(STG[0] + 34, STG[1] + 10, 'TBK1', { col: TBK, size: 13, w: 800, op: sub(p, .5, .6) });
          Lb(190, DY - 108, 'IRF3', { col: IRF, size: 18, w: 800, op: sub(p, .9, 1) });
        }
        if (step === 2) {
          Lb(128, DY - 90, 'ATF-2/c-Jun', { col: ATF, size: 12, w: 700, op: sub(p, .12, .22) });
          Lb(199, DY - 90, 'IRF3', { col: IRF, size: 13, w: 800, op: sub(p, .22, .3) });
          Lb(263, DY - 90, 'NF-κB', { col: NFKB, size: 13, w: 800, op: sub(p, .3, .38) });
          Lb(178, DY + 62, T2('enhanceosoom · 8 eiwitten', 'enhanceosome · 8 proteins'), { col: IRF, size: 13, w: 800, op: sub(p, .34, .42) });
          Lb(196, DY - 56, 'CBP', { col: '#1a1240', size: 13, w: 800, halo: false, op: sub(p, .42, .5) });
          Lb(TSS + 26, DY + 34, 'Pol II', { col: POL, size: 12, w: 800, op: sub(p, .74, .8) });
          Lb(nx, DY + 56, T2('klosje', 'spool'), { col: '#c4cad8', size: 13, w: 700, op: 1 - sub(p, .58, .64) });
          Lb((TATA[0] + TATA[1]) / 2, DY + 34, 'TATA', { col: '#ffc247', size: 12, w: 700, op: sub(p, .7, .78) });
          Lb(nx + 34, DY - 40, 'Ac', { col: C.acetyl, size: 12, w: 800, anchor: 'start', op: acK * (1 - sub(p, .58, .64)) });
          Lb(350, DY + 62, T2('IFNB1-gen', 'IFNB1 gene'), { col: C.dna2, size: 13, w: 800, op: sub(p, .76, .86) });
          Lb(TSS + 70, DY - 122, 'mRNA', { col: C.rna, size: 14, w: 800, anchor: 'end', op: sub(p, .88, .98) });
        }
        if (step === 4) {
          const k3v = sub(p, .56, .8);
          Lb(215, 735, 'ER', { col: C.mem, size: 20, w: 800 });
          Lb(505, 768, 'Golgi', { col: C.mem, size: 20, w: 800 });
          Lb(345, 560, T2('signaalpeptide eraf', 'signal peptide off'), { col: SIG, size: 16, op: sub(p, .14, .2) * (1 - sub(p, .26, .32)) });
          Lb(260, 668, T2('suiker erbij', 'sugar added'), { col: '#9fb0cc', size: 16, op: sub(p, .24, .28) * (1 - sub(p, .34, .4)) });
          Lb(MX1 - 16, 790, T2('celmembraan', 'cell membrane'), { col: C.mem, size: 16, anchor: 'end' });
          Lb(lerp(585, MX1 - 26, ease(k3v)), 560 - Math.sin(k3v * Math.PI) * 24, T2('blaasje', 'vesicle'), { col: '#c9a574', size: 16, w: 700, op: sub(p, .56, .6) * (1 - sub(p, .8, .84)) });
          Lb(MX1 + 40, 548, 'IFN-β', { col: IFN, size: 18, w: 800, anchor: 'start', op: sub(p, .9, 1) });
        }
        if (step === 5) {
          Lb(MX2 + 74, R2Y + 6, 'IFNAR2', { col: R2, size: 16, w: 800, anchor: 'start', op: sub(p, .05, .15) });
          Lb(MX2 + 74, lerp(R1Y0, R1Y, r1K) + 22, 'IFNAR1', { col: R1, size: 16, w: 800, anchor: 'start', op: sub(p, .05, .15) });
          Lb(MX2 + 46, R2Y - 26, 'JAK', { col: JAK, size: 14, w: 800, op: sub(p, .7, .8) });
          Lb(lerp(MX1 + 60, DOCK[0], flyK) - 36, lerp(600, DOCK[1], flyK) + 6 - Math.sin(flyK * Math.PI) * 50, 'IFN-β', { col: IFN, size: 18, w: 800, anchor: 'end' });
          Lb(MX2 + 20, 440, T2('buurcel', 'neighbouring cell'), { col: SHIELD, size: 18, w: 800, anchor: 'start' });
        }
        if (step === 6) {
          Lb(MX2 + 84, 610, 'ISGF3', { col: ST1, size: 18, w: 800, anchor: 'start', op: 1 - sub(p, .15, .25) });
          Lb(MX2 + 84, 632, 'STAT1 · STAT2 · IRF9', { col: C.muted, size: 13, anchor: 'start', op: 1 - sub(p, .15, .25) });
          Lb((ISRE[0] + ISRE[1]) / 2, DY2 + 36, 'ISRE', { col: ST1, size: 14, w: 800, op: sub(p, .45, .55) });
          Lb(ISRE[1] + 130, DY2 + 44, T2('honderden afweergenen', 'hundreds of defence genes'), { col: C.rna, size: 16, w: 800, op: sub(p, .65, .78) });
          Lb(1330, 560, T2('afweereiwitten', 'defence proteins'), { col: SHIELD, size: 18, w: 800, op: sub(p, .85, .95) });
        }
        if (step === 7) Lb(1330, 566, T2('op hun hoede', 'on guard'), { col: SHIELD, size: 22, w: 800, op: sub(p, .2, .35) });
        $('if-lbl').innerHTML = lb;
      },
    };
  },
};
export default SCENE;
