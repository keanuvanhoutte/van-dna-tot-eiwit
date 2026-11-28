import { C, L, T2, svgOpen, txt, mono, cam, FULL, sub, ease, lerp, clamp, f1, rng } from '../../kit.js';
import { ST, nucleo, panel, smooth } from './_a_kit.js';
import { eiwitPad } from '../../bio.js';

/*
 * Chromosoom: karyogram (46), bouw van een metafasechromosoom (zusterchromatiden, centromeer, telomeren, cohesine, condensine).
 * Lengtes (Mb) volgens T2T-CHM13 v2.0 (Y: T2T-HG002); centromeerpositie = aandeel p-arm (benaderd uit GRCh38-centromeren).
 */
const CHR = [
  ['1', 248.4, .50], ['2', 242.7, .38], ['3', 201.1, .45], ['4', 193.6, .26], ['5', 182.0, .27], ['6', 172.1, .35],
  ['7', 160.6, .38], ['8', 146.3, .31], ['9', 150.6, .30], ['10', 134.8, .30], ['11', 135.1, .40], ['12', 133.3, .27],
  ['13', 113.6, .15], ['14', 101.2, .16], ['15', 99.8, .18], ['16', 96.3, .41], ['17', 84.3, .30], ['18', 80.5, .22],
  ['19', 61.7, .45], ['20', 66.2, .43], ['21', 45.1, .26], ['22', 51.3, .29], ['X', 154.3, .39], ['Y', 62.5, .17],
];
const ACRO = new Set(['13', '14', '15', '21', '22']);
const KY = 130, KS = 1.2;            // bovenkant karyogram, px per Mb
const BX = 420, BC = 620, LEN = 360, CF = .46, W = 50, TOP = BC - LEN * CF;  // groot chromosoom

/* één chromatide (verticaal) met centromeerinsnoering en eenvoudige G-banden */
function chromatid(x, top, len, cfrac, w, col, bands = 0, seed = 1) {
  const cy = top + len * cfrac, r = w / 2;
  let s = `<rect x="${f1(x - r)}" y="${f1(top)}" width="${f1(w)}" height="${f1(Math.max(w, cy - top - w * .15))}" rx="${f1(r)}" fill="${col}"/>` +
    `<rect x="${f1(x - r)}" y="${f1(cy + w * .15)}" width="${f1(w)}" height="${f1(Math.max(w, top + len - cy - w * .15))}" rx="${f1(r)}" fill="${col}"/>` +
    `<rect x="${f1(x - r * .55)}" y="${f1(cy - w * .3)}" width="${f1(w * .55)}" height="${f1(w * .6)}" fill="${col}"/>`;
  if (bands) {
    const rr = rng(seed);
    for (let i = 0; i < bands; i++) {
      const y = top + w * .6 + rr() * (len - w * 1.2), h = 2 + rr() * len * .03;
      if (Math.abs(y - cy) < w * .5) continue;
      s += `<rect x="${f1(x - r + 1)}" y="${f1(y)}" width="${f1(w - 2)}" height="${f1(h)}" fill="#0a1224" opacity=".45"/>`;
    }
  }
  return s;
}

export default {
  id: 'chromosoom',
  title: { nl: 'Chromosoom', en: 'Chromosome' },
  scale: { nl: '≈ 1–10 µm (metafase)', en: '≈ 1–10 µm (metaphase)' },
  time: { nl: 'mitose ≈ 1 uur', en: 'mitosis ≈ 1 hour' },
  org: { nl: 'mens (46,XX of 46,XY)', en: 'human (46,XX or 46,XY)' },
  legend: [[C.dna, { nl: 'chromatide / DNA', en: 'chromatid / DNA' }], ['#ffc247', { nl: 'cohesine', en: 'cohesin' }], [C.prot, { nl: 'kinetochoor', en: 'kinetochore' }], ['#7fdc6a', { nl: 'microtubuli', en: 'microtubules' }], ['#dfe6f5', { nl: 'telomeer (DNA: TTAGGG)ₙ', en: 'telomere (DNA: TTAGGG)ₙ' }], [C.rrna, { nl: 'rDNA (NOR)', en: 'rDNA (NOR)' }], ['#5fd3e6', { nl: 'condensine', en: 'condensin' }]],
  simplified: {
    nl: 'Lengtes in het karyogram zijn op schaal (T2T-referentie), maar de centromeerposities zijn benaderd en de banden zijn schematisch (geen echt G-bandpatroon). Cohesine en condensine zijn als ringen getekend; in een echt chromosoom zijn het er duizenden. Het aantal lussen, microtubuli en telomeerherhalingen is sterk verminderd.',
    en: 'Lengths in the karyogram are to scale (T2T reference), but centromere positions are approximate and the bands are schematic (not a real G-banding pattern). Cohesin and condensin are drawn as rings; a real chromosome has thousands. The number of loops, microtubules and telomere repeats is strongly reduced.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: C.dna, t: { nl: 'chromosomenparen', en: 'chromosome pairs' }, m: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'],d: { nl: 'De 22 gewone paren chromosomen, gerangschikt van groot naar klein. Van elk paar komt er één van de moeder en één van de vader.', en: 'The 22 ordinary pairs of chromosomes, arranged from large to small. Of each pair, one comes from the mother and one from the father.' },
      p: { nl: 'Karyogram van de 22 autosoomparen; lengtes op schaal volgens de T2T-referentie, banden schematisch.', en: 'Karyogram of the 22 autosome pairs; lengths to scale from the T2T reference, bands schematic.' } },
    { c: '#e08f8f', t: { nl: 'geslachtschromosomen', en: 'sex chromosomes' }, m: ['X', 'Y', '(man: 46,XY)', '(male: 46,XY)'], d: { nl: 'X en Y bepalen mee het geslacht: een vrouw heeft XX, een man XY.', en: 'X and Y help determine sex: a woman has XX, a man XY.' },
      p: { nl: 'Gonosomen; karyotype 46,XX of 46,XY.', en: 'Sex chromosomes; karyotype 46,XX or 46,XY.' } },
    { c: C.rrna, t: { nl: 'rDNA-knopjes', en: 'rDNA knobs' }, d: { nl: 'De groene bolletjes bovenaan vijf kleine chromosomen (13, 14, 15, 21, 22): daar liggen de genen voor het meeste ribosoom-RNA.', en: 'The green dots on top of five small chromosomes (13, 14, 15, 21, 22): that is where the genes for most ribosomal RNA lie.' },
      p: { nl: 'Nucleolusorganisatorgebieden (NOR) met rDNA-herhalingen op de korte armen van de acrocentrische chromosomen.', en: 'Nucleolus organiser regions (NORs) with rDNA repeats on the short arms of the acrocentric chromosomes.' } },
    { c: '#fff', t: '50 Mb', d: { nl: 'Schaalbalk: zo lang is een stuk van 50 miljoen basenparen.', en: 'Scale bar: this is how long a stretch of 50 million base pairs is.' },
      p: { nl: 'Schaalbalk van 50 megabasen.', en: 'Scale bar of 50 megabases.' } },
    { c: C.dna, t: { nl: 'zusterchromatiden', en: 'sister chromatids' }, m: ['p-arm', 'p arm', 'q-arm', 'q arm'], d: { nl: 'Na het kopiëren heeft een chromosoom twee gelijke helften. Elke helft heeft een korte arm (p) en een lange arm (q).', en: 'After copying, a chromosome has two identical halves. Each half has a short arm (p) and a long arm (q).' },
      p: { nl: 'Twee identieke zusterchromatiden na replicatie; p-arm (kort) en q-arm (lang) aan weerszijden van het centromeer.', en: 'Two identical sister chromatids after replication; p arm (short) and q arm (long) on either side of the centromere.' } },
    { c: C.muted, t: { nl: 'centromeer', en: 'centromere' }, m: ['Centromeer', 'Centromere'], d: { nl: 'De insnoering waar de twee helften het langst samenhangen en waar de trekdraden aanhaken.', en: 'The narrow point where the two halves stay joined longest and where the pulling fibres attach.' },
      p: { nl: 'Primaire insnoering; draagt het kinetochoor.', en: 'Primary constriction; carries the kinetochore.' } },
    { c: '#c78bf0', t: { nl: 'centromeer-DNA', en: 'centromere DNA' }, m: ['α-satelliet-DNA · CENP-A-nucleosomen (paars)', 'α-satellite DNA · CENP-A nucleosomes (purple)'], d: { nl: 'Het DNA van het centromeer: steeds hetzelfde stukje DNA herhaald, rond kralen met een speciaal histon (de paarse kralen).', en: 'The centromere’s DNA: the same piece of DNA repeated over and over, around beads with a special histone (the purple beads).' },
      p: { nl: 'α-satelliet-DNA (monomeer 171 bp) met nucleosomen die de H3-variant CENP-A bevatten; CENP-A markeert epigenetisch het centromeer.', en: 'α-satellite DNA (171 bp monomer) with nucleosomes containing the H3 variant CENP-A; CENP-A epigenetically marks the centromere.' } },
    { c: C.prot, t: { nl: 'kinetochoor', en: 'kinetochore' }, m: ['binnen', 'buiten', 'inner', 'outer'], d: { nl: 'Een groot eiwitcomplex op het centromeer, waaraan de trekdraden vastgrijpen. De binnenlaag zit vast op het DNA; de buitenlaag (met Ndc80) houdt de trekdraad vast.', en: 'A large protein complex on the centromere that the pulling fibres grab onto. The inner layer sits on the DNA; the outer layer (with Ndc80) holds the pulling fibre.' },
      p: { nl: 'Kinetochoor: eiwitcomplex op het centromeer dat de microtubuli van de spoelfiguur bindt. Binnenste laag: CCAN op CENP-A-nucleosomen; buitenste laag: KMN-netwerk met Ndc80, dat de microtubulus bindt.', en: 'Kinetochore: protein complex on the centromere that binds the spindle microtubules. Inner layer: CCAN on CENP-A nucleosomes; outer layer: KMN network with Ndc80, which binds the microtubule.' } },
    { c: '#7fdc6a', t: { nl: 'microtubuli', en: 'microtubules' }, d: { nl: 'De groene trekdraden die bij de celdeling de twee helften uit elkaar trekken.', en: 'The green pulling fibres that pull the two halves apart during cell division.' },
      p: { nl: 'Kinetochoormicrotubuli van de mitotische spoel.', en: 'Kinetochore microtubules of the mitotic spindle.' } },
    { c: '#ffc247', t: { nl: 'cohesine', en: 'cohesin' }, m: ['(blijft bij het centromeer)', '(stays at the centromere)'], d: { nl: 'De gele ringen houden de twee helften samen. Bij de deling verdwijnen ze eerst van de armen; de laatste bij het centromeer worden doorgeknipt.', en: 'The yellow rings hold the two halves together. During division they first leave the arms; the last ones at the centromere are cut.' },
      p: { nl: 'Cohesinecomplex dat zusterchromatidecohesie verzorgt; in de profase van de armen verwijderd, aan het centromeer door shugoshin beschermd tot separase het in de anafase klieft.', en: 'Cohesin complex mediating sister chromatid cohesion; removed from the arms in prophase, protected at the centromere by shugoshin until separase cleaves it in anaphase.' } },
    { c: '#dfe6f5', t: { nl: 'telomeer', en: 'telomere' }, m: ['Telomeer', 'Telomere', 'TTAGGG'], d: { nl: 'Het uiteinde van een chromosoom: veel herhalingen van de letters TTAGGG die het einde beschermen.', en: 'The end of a chromosome: many repeats of the letters TTAGGG that protect the end.' },
      p: { nl: 'Telomeer-DNA: tandemherhalingen 5′-TTAGGG-3′ (typisch ~10–15 kb).', en: 'Telomeric DNA: tandem 5′-TTAGGG-3′ repeats (typically ~10–15 kb).' } },
    { c: C.dna, t: { nl: '3′-overhang', en: '3′ overhang' }, m: ['5′', '3′'], d: { nl: 'Op het einde steekt één DNA-streng iets verder uit dan de andere.', en: 'At the end one DNA strand sticks out a little further than the other.' },
      p: { nl: 'Enkelstrengige G-rijke 3′-overhang van de telomeer; 5′ en 3′ geven de richting van elke streng.', en: 'Single-stranded G-rich 3′ overhang of the telomere; 5′ and 3′ give the direction of each strand.' } },
    { c: C.dna2, t: { nl: 'complementaire streng', en: 'complementary strand' }, m: ['complementaire streng (CCCTAA)ₙ', 'complementary strand (CCCTAA)ₙ'], d: { nl: 'De tweede DNA-streng van het uiteinde, met de passende letters CCCTAA.', en: 'The second DNA strand of the end, with the matching letters CCCTAA.' },
      p: { nl: 'C-rijke streng (CCCTAA)ₙ, complementair aan de TTAGGG-streng.', en: 'C-rich strand (CCCTAA)ₙ, complementary to the TTAGGG strand.' } },
    { c: C.prot, t: 'telomerase', d: { nl: 'Een enzym met een eigen stukje RNA als mal. Het kan het uitstekende uiteinde verlengen met nieuwe TTAGGG-stukjes.', en: 'An enzyme with its own piece of RNA as a template. It can extend the protruding end with new TTAGGG pieces.' },
      p: { nl: 'Ribonucleoproteïne-reverse-transcriptase (TERT + TR-RNA) dat TTAGGG-herhalingen aan de 3′-overhang toevoegt.', en: 'Ribonucleoprotein reverse transcriptase (TERT + TR RNA) that adds TTAGGG repeats to the 3′ overhang.' } },
    { c: '#c78bf0', t: 'shelterin', d: { nl: 'Eiwitten die op het uiteinde zitten en het afschermen, zodat de cel het niet voor een DNA-breuk aanziet.', en: 'Proteins that sit on the end and shield it, so the cell does not mistake it for a DNA break.' },
      p: { nl: 'Shelterincomplex (o.a. TRF1, TRF2, POT1) dat telomeren beschermt tegen DNA-schadesignalering.', en: 'Shelterin complex (incl. TRF1, TRF2, POT1) that protects telomeres from DNA damage signalling.' } },
    { c: '#5fd3e6', t: { nl: 'condensine', en: 'condensin' }, m: ['lussen', 'loops', 'rond een as', 'around an axis'], d: { nl: 'Bij de celdeling vouwt dit eiwit elke helft tot een rij lussen rond een as. Zo wordt het DNA veel korter.', en: 'During cell division this protein folds each half into a row of loops around an axis. This makes the DNA much shorter.' },
      p: { nl: 'SMC-complex dat mitotische chromatiden compacteert tot een reeks lussen rond een centrale as.', en: 'SMC complex that compacts mitotic chromatids into an array of loops around a central axis.' } },
    { c: C.dna2, t: { nl: 'chromosoomterritorium', en: 'chromosome territory' }, m: ['chromosoomterritorium (interfase)', 'chromosome territory (interphase)'], d: { nl: 'Na de deling vouwt het chromosoom weer open en neemt het een eigen gebied in de kern in.', en: 'After division the chromosome unfolds again and takes up its own region in the nucleus.' },
      p: { nl: 'Interfase-chromosoomterritorium: gedecondenseerd chromatine in een eigen kerndomein.', en: 'Interphase chromosome territory: decondensed chromatin in its own nuclear domain.' } },
  ],
  steps: [
    ST(8000, cam(800, 290, 1560), '46 chromosomen', '46 chromosomes',
      'Een lichaamscel heeft 23 paren chromosomen: 22 gewone paren en XX of XY. Eén set is ruim 3 miljard basenparen.',
      'A body cell has 23 pairs of chromosomes: 22 ordinary pairs plus XX or XY. One set is over 3 billion base pairs.'),
    ST(8000, cam(1130, 290, 900), 'Groot en klein', 'Large and small',
      'Chromosoom 1 is ruim 5 keer zo lang als nr. 21. Vijf chromosomen dragen de genen voor het meeste ribosoom-RNA.',
      'Chromosome 1 is over five times as long as chromosome 21. Five of them carry the genes for most ribosomal RNA.'),
    ST(8000, cam(430, 628, 820), 'Een gekopieerd chromosoom', 'A copied chromosome',
      'Na het kopiëren heeft een chromosoom twee gelijke helften. Ze hangen samen aan een insnoering: het centromeer.',
      'After copying, a chromosome has two identical halves. They are joined at a narrow point: the centromere.'),
    ST(8500, cam(430, 628, 820), 'Ringen houden de helften samen', 'Rings hold the halves together',
      'Eiwitringen houden de twee helften bij elkaar. Pas bij de deling knipt een enzym (separase) de laatste ringen door.',
      'Protein rings hold the two halves together. Only at division does an enzyme (separase) cut the last rings.'),
    ST(8500, cam(1200, 560, 760), 'Hier haken de trekdraden aan', 'Where the pulling fibres attach',
      'Op het centromeer zit een eiwitcomplex (kinetochoor). Daar haken de draden aan die de helften uiteentrekken.',
      'A protein complex (kinetochore) sits on the centromere. The fibres that pull the halves apart attach there.'),
    ST(8500, cam(1200, 780, 760), 'Beschermde uiteinden', 'Protected ends',
      'De uiteinden (telomeren) zijn veel herhalingen van TTAGGG. Eiwitten schermen ze af; een enzym kan ze verlengen.',
      'The ends (telomeres) are many repeats of TTAGGG. Proteins shield them; an enzyme can lengthen them.'),
    ST(8500, cam(400, 628, 900), 'Opvouwen voor de deling', 'Folding up for division',
      'Bij de celdeling vouwt een eiwit elke helft tot een rij lussen. Het DNA is dan ~10 000 keer korter.',
      'During cell division a protein folds each half into a row of loops. The DNA is then ~10,000 times shorter.'),
    ST(7500, cam(430, 628, 900), 'Weer uitgevouwen', 'Unfolded again',
      'Na de celdeling vouwt elk chromosoom weer open en krijgt het een eigen plek in de kern.',
      'After cell division each chromosome unfolds again and gets its own place in the nucleus.'),
  ],
  svg() {
    // ---- karyogram ----
    let kar = '';
    const pitch = 1500 / 24;
    CHR.forEach(([n, mb, cf], i) => {
      const cx = 60 + i * pitch + pitch / 2, len = mb * KS, w = 14;
      const isY = n === 'Y', isX = n === 'X';
      const col = isX || isY ? '#e08f8f' : C.dna;
      const pair = isY ? [cx] : isX ? [cx] : [cx - 9, cx + 9];
      let g = '';
      pair.forEach((x, k) => {
        g += chromatid(x, KY, len, cf, w, col, 6, i * 7 + 3);
        if (ACRO.has(n)) g += `<circle cx="${f1(x)}" cy="${KY - 9}" r="4.5" fill="${C.rrna}"/><line x1="${f1(x)}" y1="${KY - 4}" x2="${f1(x)}" y2="${KY + 2}" stroke="${C.rrna}" stroke-width="2"/>`;
      });
      const lab = isX ? 'X' : isY ? 'Y' : n;
      g += txt(cx, KY + len + 24, lab, C.text, 17, 'middle', 700);
      if (ACRO.has(n)) kar += `<g data-node="nucleolus" data-color="${C.rrna}" data-label="${T2('rDNA → nucleolus', 'rDNA → nucleolus')}" ${n === '13' ? '' : 'data-nolabel'}>${g}${n === '13' ? `<circle data-anchor="nucleolus" cx="${f1(cx + 120)}" cy="${KY - 24}" r="1" fill="none"/>` : ''}</g>`;
      else kar += g;
    });
    kar += txt(1572, KY + 236, T2('geslachtschromosomen', 'sex chromosomes'), '#e08f8f', 21, 'end') + txt(1572, KY + 264, T2('(man: 46,XY)', '(male: 46,XY)'), '#e08f8f', 21, 'end');
    // schaalbalk 50 Mb
    kar += `<line x1="1430" y1="${KY + 300}" x2="${1430 + 50 * KS}" y2="${KY + 300}" stroke="#fff" stroke-width="3"/>` + txt(1430 + 25 * KS, KY + 328, '50 Mb', '#fff', 21);

    // ---- groot metafasechromosoom (twee zusterchromatiden) ----
    const top = TOP, len = LEN;
    const sis = dx => chromatid(BX + dx, top, len, CF, W, C.dna, 14, 5);
    const big = `<g id="cs-sisA">${sis(-W / 2 - 3)}</g><g id="cs-sisB">${sis(W / 2 + 3)}<rect x="${BX - 12}" y="${BC - 9}" width="24" height="18" rx="6" fill="${C.dna}"/></g>`;
    // telomeerkappen
    const telo = [[-1, top], [1, top], [-1, top + len], [1, top + len]].map(([sd, y]) =>
      `<rect x="${f1(BX + sd * (W / 2 + 3) - W / 2 + 2)}" y="${f1(y < BC ? y : y - 14)}" width="${W - 4}" height="14" rx="7" fill="#dfe6f5"/>`).join('');   // telomeer: DNA-uiteinde, neutrale merkkleur (oranje = RNA)

    // ---- inzet centromeer ----
    let cen = panel(860, 400, 680, 300, T2('Centromeer', 'Centromere'), '#2a3a60', 20);
    // α-satelliet-array met CENP-A-nucleosomen
    cen += `<g data-node="nucleosoom" data-color="${C.histone}" data-nolabel><path d="M900,590 L1450,590" stroke="${C.dna}" stroke-width="4"/>`;   // DNA dat van nucleosoom naar nucleosoom loopt
    for (let i = 0; i < 9; i++) {
      const x = 930 + i * 58, nu = nucleo(x, 590, 20, { rot: -90 + i * 25, w: 5, core: i % 3 === 1 ? C.histone : '#c78bf0' });
      cen += nu.svg;
    }
    cen += `</g>`;
    // kinetochoor in twee lagen (detailronde 28-11-2026): binnenste laag (CCAN) op de CENP-A-nucleosomen, buitenste laag (KMN) met
    // staafvormige Ndc80-complexen die met hun kopjes aan de microtubulus binden; microtubuli als holle buizen met gekrulde
    // protofilamenten aan het plus-uiteinde (Musacchio & Desai 2017)
    cen += `<path d="${eiwitPad(1160, 555, 232, 9, 112, .04)}" fill="rgba(155,123,255,.35)" stroke="${C.prot}" stroke-width="2.5"/>` +
      `<path d="${eiwitPad(1160, 532, 232, 8, 113, .04)}" fill="rgba(155,123,255,.55)" stroke="${C.prot}" stroke-width="2.5"/>` +
      txt(1404, 561, T2('binnen', 'inner'), '#c9b8ff', 15, 'start') + txt(1404, 537, T2('buiten', 'outer'), '#c9b8ff', 15, 'start');
    for (let i = 0; i < 7; i++) {
      const xb = 960 + i * 70, xt = 1000 + i * 55, yb = 502, yt = 444, L0 = Math.hypot(xb - xt, yb - yt), nx = (yb - yt) / L0, ny = -(xb - xt) / L0;
      cen += `<path d="M${f1(xt + nx * 6)},${yt} L${f1(xb + nx * 6)},${f1(yb + ny * 6)} M${f1(xt - nx * 6)},${yt} L${f1(xb - nx * 6)},${f1(yb - ny * 6)}" stroke="#7fdc6a" stroke-width="3.5"/>` +
        `<line x1="${xt}" y1="${yt}" x2="${xb}" y2="${yb}" stroke="#7fdc6a" stroke-width="1.5" opacity=".5"/>` +
        `<path d="M${f1(xb + nx * 6)},${f1(yb + ny * 6)} q${f1(nx * 8)},4 ${f1(nx * 10)},-3 M${f1(xb - nx * 6)},${f1(yb - ny * 6)} q${f1(-nx * 8)},4 ${f1(-nx * 10)},-3" stroke="#7fdc6a" stroke-width="3" fill="none"/>` +
        [-9, 9].map(d => `<line x1="${xb + d}" y1="526" x2="${f1(xb + d * .7 + (xt - xb) * .12)}" y2="${f1(yb - 8)}" stroke="#d6ccff" stroke-width="2.5"/><circle cx="${f1(xb + d * .7 + (xt - xb) * .12)}" cy="${f1(yb - 9)}" r="3.5" fill="#d6ccff"/>`).join('');
    }
    cen += txt(872, 472, T2('kinetochoor', 'kinetochore'), '#fff', 16, 'start') + `<path d="M905,480 Q918,515 935,528" stroke="#fff" stroke-width="1.5" fill="none"/>`;
    cen += txt(1525, 470, T2('microtubuli', 'microtubules'), '#7fdc6a', 18, 'end');
    cen += txt(1170, 650, T2('α-satelliet-DNA · CENP-A-nucleosomen (paars)', 'α-satellite DNA · CENP-A nucleosomes (purple)'), C.muted, 17);

    // ---- inzet telomeer ----
    let tel = panel(860, 720, 680, 170, T2('Telomeer', 'Telomere'), '#2a3a60', 20);
    const rep = 'TTAGGG';
    for (let i = 0; i < 5; i++) {
      tel += `<rect x="${900 + i * 100}" y="790" width="92" height="30" rx="6" fill="rgba(79,143,247,.22)" stroke="${C.dna}" stroke-width="2"/>` + mono(946 + i * 100, 811, rep, C.dna, 16);   // G-rijke DNA-streng (zoals in telomeren)
    }
    tel += `<rect x="1400" y="790" width="92" height="30" rx="6" fill="rgba(79,143,247,.22)" stroke="${C.dna}" stroke-width="2" stroke-dasharray="4 3"/>` + mono(1446, 811, rep, C.dna, 16);
    tel += txt(1452, 864, T2("3′-overhang", "3′ overhang"), C.dna, 13) + txt(890, 811, "5′", C.text, 15, 'end') + txt(1510, 811, "3′", C.text, 15, 'start');
    tel += `<path d="M900,835 L1390,835" stroke="${C.dna2}" stroke-width="4"/>` + txt(1145, 870, T2('complementaire streng (CCCTAA)ₙ', 'complementary strand (CCCTAA)ₙ'), C.dna2, 13) +
      txt(890, 840, "3′", C.text, 15, 'end') + txt(1398, 840, "5′", C.text, 15, 'start');
    // telomerase op het uitstekende 3′-uiteinde (verlengt het met nieuwe TTAGGG-herhalingen)
    tel += `<g id="cs-tert"><path d="${eiwitPad(1446, 774, 44, 15, 884, .07)}" fill="${C.prot}" stroke="#0a1224" stroke-width="1.5"/><path d="M1420,786 q10,-5 20,0 t20,0 t14,0" stroke="${C.rna}" stroke-width="2.2" fill="none"/>${txt(1446, 778, 'telomerase', '#0a1224', 13, 'middle', 700)}</g>`;   // lila eiwit (TERT) met oranje RNA-mal (hTR), zoals in de scène telomeren
    tel += `<g id="cs-shel">${[960, 1100, 1240].map(x => `<path d="${eiwitPad(x, 775, 30, 12, 883, .07)}" fill="#c78bf0" opacity=".8"/>`).join('')}${txt(1330, 772, 'shelterin', '#c78bf0', 14, 'start')}</g>`;

    // ---- condensinelussen op een arm ----
    let loops = '';
    const r3 = rng(9), ax = BX - W / 2 - 3;
    loops += `<line x1="${ax}" y1="${TOP + 12}" x2="${ax}" y2="${BC - 20}" stroke="#5fd3e6" stroke-width="3" stroke-dasharray="4 4"/>`;
    for (let i = 0; i < 14; i++) {
      const y = TOP + 18 + i * 11, side = i % 2 ? 1 : -1, L2 = W * .55 + r3() * 14;
      loops += `<path d="M${ax},${y} C${f1(ax + side * L2)},${f1(y - 16)} ${f1(ax + side * L2)},${f1(y + 20)} ${ax},${f1(y + 6)}" stroke="${C.dna2}" stroke-width="2.6" fill="none"/>`;
      loops += `<circle cx="${ax}" cy="${f1(y + 3)}" r="4" fill="#5fd3e6"/>`;
    }
    loops += txt(ax - 70, TOP + 60, T2('lussen', 'loops'), C.dna2, 16, 'end') + txt(ax - 70, TOP + 82, T2('rond een as', 'around an axis'), C.dna2, 14, 'end') +
      txt(ax - 70, TOP + 120, T2('condensine', 'condensin'), '#5fd3e6', 16, 'end');
    return svgOpen() + `
    <g id="cs-kar">${kar}</g>
    <g id="cs-big">
      <g id="cs-rep" data-node="replicatie" data-color="${C.dna}" data-label="${T2('Zusterchromatiden (na replicatie)', 'Sister chromatids (after replication)')}">${big}<circle data-anchor="replicatie" cx="${BX + 170}" cy="${top + 70}" r="1" fill="none"/></g>
      <g id="cs-telo" data-node="telomeren" data-color="#dfe6f5" data-label="${T2('Telomeren', 'Telomeres')}">${telo}<circle data-anchor="telomeren" cx="${BX + 110}" cy="${top + len + 5}" r="1" fill="none"/></g>
      <g id="cs-coh"></g>
      <g id="cs-kin"></g>
      <g id="cs-loops" data-node="chromatine" data-color="${C.dna2}" data-nolabel opacity="0">${loops}</g>
      <g id="cs-lab" font-family="Inter">
        ${txt(BX - 140, BC - 95, T2('p-arm', 'p arm'), C.text, 20)}${txt(BX - 140, BC + 120, T2('q-arm', 'q arm'), C.text, 20)}
        <path d="M${BX - 110},${BC} L${BX - 45},${BC}" stroke="${C.muted}" stroke-width="2" marker-end="url(#arrow)"/>${txt(BX - 118, BC + 6, T2('centromeer', 'centromere'), C.muted, 18, 'end')}
        
      </g>
      <g id="cs-inter" opacity="0"></g>
    </g>
    <g id="cs-cen">${cen}</g>
    <g data-node="telomeren" data-color="#dfe6f5" data-nolabel id="cs-tel">${tel}</g>
    <g data-node="chromatine" data-color="${C.dna}" data-label="${T2('Chromatine →', 'Chromatin →')}"><g id="cs-chr"></g><circle id="cs-chrA" data-anchor="chromatine" cx="${BX - 150}" cy="${top + 5}" r="1" fill="none"/></g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    const top = TOP, len = LEN;
    // posities van cohesineringen langs de armen (y) en bij het centromeer
    const armY = [top + 40, top + 95, BC + 60, BC + 120, BC + 175];
    const cohRing = (y, op) => op < .01 ? '' : `<ellipse cx="${BX}" cy="${f1(y)}" rx="${W + 12}" ry="8" fill="none" stroke="#ffc247" stroke-width="5" opacity="${f1(op)}"/>`;
    const r = rng(4);
    const blob = [];
    let wx = BX, wy = BC - 150, wa = 1.2;
    for (let i = 0; i < 60; i++) {
      blob.push([wx, wy]);
      wa += (r() - .5) * 1.6; wx += Math.cos(wa) * 22; wy += Math.sin(wa) * 22;
      const ex = (wx - BX) / 125, ey = (wy - BC) / 170;
      if (ex * ex + ey * ey > 1) { wa += Math.PI * .9; wx = BX + (wx - BX) * .9; wy = BC + (wy - BC) * .9; }
    }
    return {
      update(t, s) {
        const { step, p } = s;
        // karyogram dimmen zodra we bij het grote chromosoom zijn
        $('cs-kar').setAttribute('opacity', step <= 1 ? 1 : 0);
        const inter = step === 7 ? ease(sub(p, .15, .8)) : 0;
        $('cs-big').setAttribute('opacity', f1(step <= 1 ? 0 : 1));
        ['cs-sisA', 'cs-sisB'].forEach(id => $(id).setAttribute('opacity', f1((1 - inter) * (step === 6 && id === 'cs-sisA' ? 1 - .75 * ease(sub(p, .1, .5)) : 1))));
        // na de deling (stap 8): één chromatide, dus geen zusterchromatiden-label en geen losse telomeerkappen meer
        $('cs-rep').setAttribute('opacity', f1(1 - inter)); $('cs-telo').setAttribute('opacity', f1(1 - inter));
        $('cs-tert').setAttribute('opacity', step === 5 ? f1(ease(sub(p, .55, .8))) : 0);
        $('cs-lab').setAttribute('opacity', f1((step >= 2 && step <= 3 ? 1 : step >= 6 ? 0 : .2) * (1 - inter)));
        // cohesine: armen verdwijnen in stap 3 (profase), centromeer blijft
        let coh = '';
        if (step >= 2 && step < 7) {
          const armOp = step === 2 ? 1 : step === 3 ? 1 - ease(sub(p, .45, .8)) : 0;
          for (const y of armY) coh += cohRing(y, armOp);
          coh += cohRing(BC - 12, 1) + cohRing(BC + 12, 1);
          if (step === 3) coh += txt(BX + 160, BC + 20, T2('cohesine', 'cohesin'), '#ffc247', 20, 'start') +
            txt(BX + 160, BC + 46, T2('(blijft bij het centromeer)', '(stays at the centromere)'), '#ffc247', 15, 'start');
        }
        $('cs-coh').innerHTML = coh;
        // kinetochoren + microtubuli (stap 4)
        const kin = step >= 4 && step <= 6 ? 1 : 0;
        $('cs-kin').innerHTML = kin ? `<path d="M${BX - 70},${BC} L${BX - 230},${BC - 40} M${BX - 70},${BC} L${BX - 230},${BC} M${BX - 70},${BC} L${BX - 230},${BC + 40} M${BX + 70},${BC} L${BX + 230},${BC - 40} M${BX + 70},${BC} L${BX + 230},${BC} M${BX + 70},${BC} L${BX + 230},${BC + 40}" stroke="#7fdc6a" stroke-width="4"/>` +
          `<path d="${eiwitPad(BX - 63, BC, 10, 17, 113, .08)}" fill="${C.prot}"/><path d="${eiwitPad(BX + 63, BC, 10, 17, 114, .08)}" fill="${C.prot}"/>` : '';
        $('cs-cen').setAttribute('opacity', step === 4 ? 1 : step === 0 || step === 1 ? 0 : f1(.2 * (1 - inter)));
        $('cs-tel').setAttribute('opacity', step === 5 ? 1 : step === 0 || step === 1 ? 0 : f1(.2 * (1 - inter)));
        $('cs-shel').setAttribute('opacity', step === 5 ? ease(sub(p, .3, .6)) : 1);
        $('cs-loops').setAttribute('opacity', step === 6 ? ease(sub(p, .1, .5)) : 0);
        // interfase: chromatine "ontvouwt" tot een territorium
        let chr = '';
        if (inter > 0) {
          const pts = blob.map(([x, y]) => [lerp(BX, x, inter), lerp(BC, y, inter)]);
          chr = `<path d="${smooth(pts)}" stroke="${C.dna}" stroke-width="3.5" fill="none" stroke-linejoin="round" opacity="${f1(inter)}"/>` +
            `<ellipse cx="${BX}" cy="${BC}" rx="${f1(150 * inter)}" ry="${f1(185 * inter)}" fill="${C.dna}" fill-opacity=".08" stroke="${C.dna}" stroke-dasharray="6 5" opacity="${f1(inter)}"/>` +
            txt(BX, BC + 245, T2('chromosoomterritorium (interfase)', 'chromosome territory (interphase)'), C.dna2, 20, 'middle', 600) ;
        }
        $('cs-chr').innerHTML = chr;
      },
    };
  },
};
