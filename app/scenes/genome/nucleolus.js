import { C, L, T2, svgOpen, txt, mono, pill, cam, FULL, sub, ease, lerp, clamp, f1, rng } from '../../kit.js';
import { ST, panel, smooth } from './_a_kit.js';
import { kernEnvelop, ptsBoog, eiwit, hexMix } from '../../bio.js';

/* K(): tekst die ook in het overzichtsbeeld (laatste stap) zichtbaar blijft */
const K = h => h.replace('<text', '<text class="keep"');

/*
 * Nucleolus: FC/DFC/GC, rDNA-herhalingen op de 5 acrocentrische chromosomen, Pol I-"kerstbomen",
 * 47S pre-rRNA → 18S + 5.8S + 28S (+ 5S van Pol III), snoRNP-modificaties, assemblage en export van pre-40S/pre-60S.
 */
const NC = [400, 385], NRX = 250, NRY = 210;
/* Eén fabriekseenheid (FC + DFC) per acrocentrisch chromosoom: het rDNA van de korte arm loopt de nucleolus in
 * en ligt opgerold in het fibrillair centrum. [chromosoom, hoek op de rand, middelpunt van de eenheid] */
const UNITS = [['13', 192, [312, 407]], ['14', 236, [312, 293]], ['15', 276, [431, 253]], ['21', 314, [541, 319]], ['22', 158, [352, 517]]];
const FCS = UNITS.map(u => u[2]);
const R_FC = 30, R_DFC = 50;
/* kernenvelop onderaan: export van ribosoomdelen door de rechter porie, import van ribosoomeiwitten door de linker */
const ENV = ptsBoog(40, 760, 370, 700, 700, 745, 40), PORE_EX = [420, 726], PORE_IN = [238, 733];
const TREE = { x0: 790, x1: 1170, y: 300 };                     // één getranscribeerde eenheid in het Miller-paneel
const PRE = { x0: 780, y: 610 };                                 // 47S-schema
const SEG = [['5′ETS', 60, '#6b7a99'], ['18S', 170, C.rrna], ['ITS1', 60, '#6b7a99'], ['5.8S', 40, '#7fe0c8'], ['ITS2', 55, '#6b7a99'], ['28S', 290, '#1fa38a'], ['3′ETS', 35, '#6b7a99']];

export default {
  id: 'nucleolus',
  title: { nl: 'Nucleolus', en: 'Nucleolus' },
  scale: { nl: '≈ 1–5 µm', en: '≈ 1–5 µm' },
  time: { nl: 'groeiende cel: ~10 000 subeenheden per minuut', en: 'growing cell: ~10,000 subunits per minute' },
  org: { nl: 'mens', en: 'human' },
  legend: [[C.rrna, 'rRNA / rDNA'], ['#9fb3d9', { nl: 'fibrillair centrum (FC)', en: 'fibrillar centre (FC)' }], ['#5a6f9e', { nl: 'dicht fibrillair component (DFC)', en: 'dense fibrillar component (DFC)' }], ['#2a3d63', { nl: 'granulair component (GC)', en: 'granular component (GC)' }], [C.prot, { nl: 'RNA-polymerase I', en: 'RNA polymerase I' }], [C.trna, 'snoRNP'], [C.dna, { nl: 'acrocentrisch chromosoom', en: 'acrocentric chromosome' }]],
  simplified: {
    nl: 'Een menselijke kern heeft meestal 1–3 nucleoli; elke nucleolus bevat veel meer FC/DFC-eenheden dan getekend. De Miller-"kerstboom" toont één actieve rDNA-eenheid met slechts enkele tientallen polymerasen. Het 47S-schema is niet op schaal en de knipvolgorde is vereenvoudigd (er zijn meerdere alternatieve routes). De tijd is een orde van grootte.',
    en: 'A human nucleus usually has 1–3 nucleoli; each nucleolus contains far more FC/DFC units than drawn. The Miller "Christmas tree" shows one active rDNA unit with only a few dozen polymerases. The 47S scheme is not to scale and the cleavage order is simplified (there are several alternative pathways). The time is an order of magnitude.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: '#4d6aa0', t: 'nucleolus', d: { nl: 'Het grootste lichaampje in de kern, zonder eigen wand. Hier maakt de cel de onderdelen van ribosomen.', en: 'The largest body in the nucleus, without its own membrane. Here the cell makes the parts of ribosomes.' },
      p: { nl: 'Membraanloos kerncompartiment gevormd rond actieve rDNA-clusters; plaats van ribosoombiogenese.', en: 'Membraneless nuclear compartment formed around active rDNA clusters; site of ribosome biogenesis.' } },
    { c: C.dna, t: { nl: 'chromosomen met rDNA', en: 'chromosomes with rDNA' }, m: ['13', '14', '15', '21', '22'], d: { nl: 'Vijf chromosomen (13, 14, 15, 21 en 22) steken met hun korte arm in de nucleolus. Daar liggen de genen voor ribosoom-RNA (groene stippellijn).', en: 'Five chromosomes (13, 14, 15, 21 and 22) stick their short arm into the nucleolus. The genes for ribosomal RNA lie there (green dashed line).' },
      p: { nl: 'Acrocentrische chromosomen met nucleolusorganisatorgebieden (NOR) op de korte armen.', en: 'Acrocentric chromosomes with nucleolus organiser regions (NORs) on their short arms.' } },
    { c: '#9fb3d9', t: { nl: 'fibrillair centrum (FC)', en: 'fibrillar centre (FC)' }, m: ['binnen: RNA maken', 'inside: making RNA'], d: { nl: 'De lichte kern van elk bolletje: hier ligt het DNA en begint het maken van ribosoom-RNA.', en: 'The light core of each sphere: the DNA lies here and making ribosomal RNA starts.' },
      p: { nl: 'Fibrillair centrum met rDNA en Pol I; transcriptie vindt plaats op de grens FC/DFC.', en: 'Fibrillar centre containing rDNA and Pol I; transcription occurs at the FC/DFC border.' } },
    { c: '#5a6f9e', t: { nl: 'dicht fibrillair deel (DFC)', en: 'dense fibrillar part (DFC)' }, m: ['midden: bijwerken', 'middle: modifying'], d: { nl: 'De donkere ring rond het lichte centrum: hier wordt het nieuwe RNA bijgewerkt en geknipt.', en: 'The dark ring around the light centre: here the new RNA is modified and cut.' },
      p: { nl: 'Dicht fibrillair component: vroege pre-rRNA-processing en modificatie door snoRNP’s (o.a. fibrillarine).', en: 'Dense fibrillar component: early pre-rRNA processing and modification by snoRNPs (incl. fibrillarin).' } },
    { c: '#2a3d63', t: { nl: 'granulair deel (GC)', en: 'granular part (GC)' }, m: ['buiten: in elkaar zetten', 'outside: assembling'], d: { nl: 'Het buitenste deel met de groene korreltjes: hier worden de ribosoomdelen in elkaar gezet.', en: 'The outer part with the green grains: here the ribosome parts are assembled.' },
      p: { nl: 'Granulair component: late processing en assemblage van pre-ribosomale deeltjes.', en: 'Granular component: late processing and assembly of pre-ribosomal particles.' } },
    { c: C.rrna, t: 'rDNA', m: ['rDNA en Pol I', 'rDNA and Pol I', 'getranscribeerde eenheid ~13 kb', 'transcribed unit ~13 kb', 'één herhaling ≈ 43–45 kb · honderden kopieën', 'one repeat ≈ 43–45 kb · hundreds of copies'], d: { nl: 'De genen voor ribosoom-RNA, in honderden kopieën achter elkaar. Elk afgelezen stuk is ongeveer 13 000 letters lang.', en: 'The genes for ribosomal RNA, in hundreds of copies one after another. Each part that is read is about 13,000 letters long.' },
      p: { nl: 'rDNA-tandemherhalingen (≈ 43–45 kb), elk met een getranscribeerde eenheid van ~13 kb.', en: 'rDNA tandem repeats (≈ 43–45 kb), each with a ~13 kb transcribed unit.' } },
    { c: C.muted, t: { nl: 'spacer (IGS)', en: 'spacer (IGS)' }, m: ['spacer (IGS) ~30 kb'], d: { nl: 'Het tussenstuk tussen twee kopieën. Het wordt geen ribosoom-RNA.', en: 'The stretch between two copies. It does not become ribosomal RNA.' },
      p: { nl: 'Intergene spacer (~30 kb) met regulatorische elementen.', en: 'Intergenic spacer (~30 kb) containing regulatory elements.' } },
    { c: '#fff', t: 'promoter', d: { nl: 'Het pijltje: de startplek waar het aflezen van elke kopie begint.', en: 'The arrow: the start site where reading of each copy begins.' },
      p: { nl: 'rDNA-promoter, herkend door SL1 en UBF voor Pol I-initiatie.', en: 'rDNA promoter, recognised by SL1 and UBF for Pol I initiation.' } },
    { c: C.prot, t: 'Pol I', d: { nl: 'De paarse bolletjes: enzymen die tegelijk één gen aflezen. Verderop is hun RNA langer, zoals een kerstboom.', en: 'The purple dots: enzymes reading one gene at the same time. Further along their RNA is longer, like a Christmas tree.' },
      p: { nl: 'RNA-polymerase I, transcribeert enkel het 47S pre-rRNA; dicht bezet (‘Miller-kerstboom’).', en: 'RNA polymerase I, transcribes only the 47S pre-rRNA; densely loaded (‘Miller Christmas tree’).' } },
    { c: C.rrna, t: '47S pre-rRNA', m: ['47S pre-rRNA (~13 kb)', '47S pre-rRNA → subeenheden', '47S pre-rRNA → subunits', '5′', '3′'], d: { nl: 'Het eerste lange RNA: drie ribosoomstukken samen, met tussenstukken ertussen.', en: 'The first long RNA: three ribosome pieces together, with spacers in between.' },
      p: { nl: 'Polycistronisch 47S-voorloper-rRNA met 18S, 5.8S en 28S, geflankeerd door ETS en gescheiden door ITS.', en: 'Polycistronic 47S precursor rRNA containing 18S, 5.8S and 28S, flanked by ETSs and separated by ITSs.' } },
    { c: '#6b7a99', t: { nl: 'opvulstukken', en: 'spacers' }, m: ['5′ETS', 'ITS1', 'ITS2', '3′ETS', 'grijs = opvulstukken (ETS, ITS): worden weggeknipt', 'grey = spacers (ETS, ITS): cut out'], d: { nl: 'De grijze stukken: ze worden weggeknipt en horen niet in het ribosoom.', en: 'The grey pieces: they are cut out and do not belong in the ribosome.' },
      p: { nl: 'Externe (5′/3′-ETS) en interne (ITS1/2) getranscribeerde spacers, verwijderd door endo- en exonucleolytische processing.', en: 'External (5′/3′ ETS) and internal (ITS1/2) transcribed spacers, removed by endo- and exonucleolytic processing.' } },
    { c: C.rrna, t: '18S', d: { nl: 'Het RNA voor het kleine ribosoomdeel.', en: 'The RNA for the small ribosome part.' },
      p: { nl: '18S rRNA, kern van de 40S-subeenheid.', en: '18S rRNA, core of the 40S subunit.' } },
    { c: '#7fe0c8', t: '5.8S', d: { nl: 'Een kort RNA voor het grote ribosoomdeel.', en: 'A short RNA for the large ribosome part.' },
      p: { nl: '5.8S rRNA, via basenparing aan 28S gebonden in de 60S-subeenheid.', en: '5.8S rRNA, base-paired with 28S in the 60S subunit.' } },
    { c: '#1fa38a', t: '28S', d: { nl: 'Het grootste RNA, voor het grote ribosoomdeel.', en: 'The largest RNA, for the large ribosome part.' },
      p: { nl: '28S rRNA, bevat het peptidyltransferasecentrum van de 60S-subeenheid.', en: '28S rRNA, contains the peptidyl transferase centre of the 60S subunit.' } },
    { c: '#bfeee2', t: '5S', m: ['(Pol III, chr 1)'], d: { nl: 'Een klein RNA voor het grote ribosoomdeel. Het wordt elders gemaakt, door een ander enzym, van genen op chromosoom 1.', en: 'A small RNA for the large ribosome part. It is made elsewhere, by a different enzyme, from genes on chromosome 1.' },
      p: { nl: '5S rRNA, getranscribeerd door Pol III van de 5S-genen op chromosoom 1, buiten de nucleolus.', en: '5S rRNA, transcribed by Pol III from the 5S genes on chromosome 1, outside the nucleolus.' } },
    { c: C.trna, t: { nl: 'gids-RNA', en: 'guide RNA' }, m: ['zet een methylgroep (box C/D)', 'adds a methyl group (box C/D)'], d: { nl: 'Een klein RNA met eiwitten. Het wijst aan waar het ribosoom-RNA een methylgroep krijgt (gele bolletjes).', en: 'A small RNA with proteins. It points out where the ribosomal RNA gets a methyl group (yellow dots).' },
      p: { nl: 'Box C/D-snoRNP: 2′-O-methylering van het ribose, geleid door basenparing van het snoRNA.', en: 'Box C/D snoRNP: 2′-O-methylation of the ribose, guided by base pairing of the snoRNA.' } },
    { c: '#ff8a8a', t: 'Ψ', m: ['verbouwt een U tot Ψ (box H/ACA)', 'turns a U into Ψ (box H/ACA)'], d: { nl: 'Een ander gids-RNA met eiwitten verbouwt een U tot pseudo-uridine (Ψ) (rode bolletjes).', en: 'Another guide RNA with proteins turns a U into pseudouridine (Ψ) (red dots).' },
      p: { nl: 'Box H/ACA-snoRNP: pseudouridylering (isomerisatie van uridine tot Ψ).', en: 'Box H/ACA snoRNP: pseudouridylation (isomerisation of uridine to Ψ).' } },
    { c: C.rrna, t: 'pre-40S', d: { nl: 'Het kleine ribosoomdeel in aanbouw: het RNA met eiwitten erop.', en: 'The small ribosome part under construction: the RNA with proteins on it.' },
      p: { nl: 'Pre-40S-deeltje met 18S-voorloper-rRNA en assemblagefactoren.', en: 'Pre-40S particle with 18S precursor rRNA and assembly factors.' } },
    { c: '#1fa38a', t: 'pre-60S', m: ['+ ~80 ribosomale', '+ ~80 ribosomal', 'eiwitten (import)', 'proteins (imported)'], d: { nl: 'Het grote ribosoomdeel in aanbouw. De ongeveer 80 eiwitten van het ribosoom worden van buiten de kern binnengehaald.', en: 'The large ribosome part under construction. The roughly 80 proteins of the ribosome are brought in from outside the nucleus.' },
      p: { nl: 'Pre-60S-deeltje (28S, 5.8S, 5S rRNA); de ~80 ribosomale eiwitten worden in het cytoplasma gemaakt en geïmporteerd.', en: 'Pre-60S particle (28S, 5.8S, 5S rRNA); the ~80 ribosomal proteins are made in the cytoplasm and imported.' } },
    { c: C.prot2, t: { nl: 'exporteiwit (CRM1)', en: 'export protein (CRM1)' }, d: { nl: 'Een eiwit dat de ribosoomdelen apart door de kernporie naar buiten helpt.', en: 'A protein that helps the ribosome parts out through the nuclear pore, each part separately.' },
      p: { nl: 'Exportine CRM1 (XPO1), RanGTP-afhankelijk, exporteert pre-40S en pre-60S via adaptors.', en: 'Exportin CRM1 (XPO1), RanGTP-dependent, exports pre-40S and pre-60S via adaptors.' } },
    { c: C.muted, t: { nl: 'kernenvelop', en: 'nuclear envelope' }, m: ['kernenvelop · kernporie', 'nuclear envelope · pore', 'cytoplasma ↓', 'cytoplasm ↓'], d: { nl: 'De dubbele wand van de kern met een poort. Daarachter (onderaan) ligt het cytoplasma.', en: 'The double wall of the nucleus with a gate. Beyond it (at the bottom) lies the cytoplasm.' },
      p: { nl: 'Kernenvelop met kernporiecomplex; scheidt nucleoplasma en cytoplasma.', en: 'Nuclear envelope with nuclear pore complex; separates nucleoplasm and cytoplasm.' } },
  ],
  steps: [
    ST(7500, cam(450, 392, 1320), 'De nucleolus', 'The nucleolus',
      'Het grootste lichaampje in de kern, zonder membraan. Hij vormt zich rond de genen voor het meeste ribosoom-RNA.',
      'The largest body in the nucleus, without a membrane. It forms around the genes for most ribosomal RNA.'),
    ST(8000, cam(535, 400, 930), 'Drie zones in elkaar', 'Three zones, one inside the other',
      'De nucleolus heeft drie zones in elkaar. Het RNA ontstaat binnenin en schuift naar buiten terwijl het rijpt.',
      'The nucleolus has three zones nested inside each other. The RNA is made inside and moves outwards as it matures.'),
    ST(8000, cam(1155, 190, 960), 'Honderden kopieën van één gen', 'Hundreds of copies of one gene',
      'De genen voor ribosoom-RNA liggen in honderden kopieën achter elkaar. De tussenstukken worden geen ribosoom-RNA.',
      'The genes for ribosomal RNA lie one after another in hundreds of copies. The spacers do not become ribosomal RNA.'),
    ST(9000, cam(1030, 290, 760), 'Kerstbomen van RNA', 'Christmas trees of RNA',
      'Tientallen enzymen lezen tegelijk één gen af. Verderop is hun RNA langer: zo lijkt het op een kerstboom.',
      'Dozens of enzymes read one gene at the same time. Further along, their RNA is longer: it looks like a Christmas tree.'),
    ST(8500, cam(1130, 610, 860), 'Eén lang RNA', 'One long RNA',
      'Het eerste RNA: drie ribosoomstukken met tussenstukken. Kleine gids-RNA’s wijzen aan waar het wordt aangepast.',
      'The first RNA holds three ribosome pieces with spacers. Small guide RNAs point out where it gets modified.'),
    ST(9000, cam(1160, 660, 980), 'Knippen en bouwen', 'Cutting and building',
      'De tussenstukken worden weggeknipt. De RNA’s gaan met ongeveer 80 eiwitten samen tot twee ribosoomdelen.',
      'The spacers are cut out. The RNAs join about 80 proteins to form two ribosome parts.'),
    ST(8500, cam(420, 665, 700), 'De delen gaan de kern uit', 'The parts leave the nucleus',
      'De twee ribosoomdelen verlaten de kern apart, via de kernporiën. Pas buiten de kern komen ze samen op een mRNA.',
      'The two ribosome parts leave the nucleus separately, through the nuclear pores. Only outside do they meet on an mRNA.'),
    ST(7000, FULL, 'Een ribosomenfabriek', 'A ribosome factory',
      'Een groeiende cel maakt duizenden ribosomen per minuut. Ongeveer 80 % van al het RNA is ribosoom-RNA.',
      'A growing cell makes thousands of ribosomes per minute. About 80% of all RNA is ribosomal RNA.'),
  ],
  svg() {
    const r = rng(5);
    // --- nucleolus ---
    let nuc = '';
    const outline = [];
    for (let a = 0; a < 360; a += 20) { const k = 1 + (r() - .5) * .12; outline.push([NC[0] + NRX * k * Math.cos(a * Math.PI / 180), NC[1] + NRY * k * Math.sin(a * Math.PI / 180)]); }
    outline.push(outline[0], outline[1]);
    nuc += `<path d="${smooth(outline)}Z" fill="#2a3d63" stroke="#4d6aa0" stroke-width="3"/>`;
    /* Acrocentrisch chromosoom net buiten de rand: lange q-arm naar buiten, centromeer, korte p-arm naar de nucleolus.
     * Vanaf de p-arm loopt het rDNA (NOR, groen) als één doorlopende draad naar zijn eenheid en ligt daar opgerold
     * in het fibrillair centrum: zo zie je dat de nucleolus rond deze genen gevormd wordt (niets zweeft). */
    const acroPlaats = hoek => {
      const a = hoek * Math.PI / 180, vx = NRX * Math.cos(a), vy = NRY * Math.sin(a), Ru = Math.hypot(vx, vy);
      const ux = vx / Ru, uy = vy / Ru;
      return { x: NC[0] + ux * (Ru + 30), y: NC[1] + uy * (Ru + 30), ux, uy, rot: Math.atan2(uy, ux) * 180 / Math.PI };
    };
    // korrels van het GC: pre-ribosomen, gelijkmatig verdeeld, niet op de eenheden of de rDNA-draden
    const draden = UNITS.map(([, hoek, [cx, cy]]) => { const { x, y, ux, uy } = acroPlaats(hoek); return [x - ux * 16, y - uy * 16, cx, cy]; });
    const opDraad = (px, py) => draden.some(([x0, y0, x1, y1]) => {
      const dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy));
      return Math.hypot(px - x0 - t * dx, py - y0 - t * dy) < 14;
    });
    let gc = '';
    for (let gy = NC[1] - NRY; gy < NC[1] + NRY; gy += 22) for (let gx = NC[0] - NRX; gx < NC[0] + NRX; gx += 22) {
      const x = gx + (r() - .5) * 14 + ((gy / 22) % 2) * 11, y = gy + (r() - .5) * 14;
      if (((x - NC[0]) / (NRX * .9)) ** 2 + ((y - NC[1]) / (NRY * .9)) ** 2 > 1) continue;
      if (FCS.some(([fx, fy]) => Math.hypot(x - fx, y - fy) < R_DFC + 9) || opDraad(x, y)) continue;
      /* rijping: dicht bij een eenheid kleine, kale RNA-korrels; verder naar buiten groter en met eiwitten erop
         (paars, rakend aan de korrel) — de fabriek werkt van binnen naar buiten */
      const dd = Math.min(...FCS.map(([fx, fy]) => Math.hypot(x - fx, y - fy))) - R_DFC, m = clamp((dd - 6) / 95);
      const rc = 3 + 3.2 * m;
      gc += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rc)}" fill="${hexMix('#8df0dc', '#1fa38a', m)}" opacity="${f1(.5 + .45 * m)}"/>`;
    }
    let fc = '', chr = '';
    UNITS.forEach(([n, hoek, [cx, cy]]) => {
      const { x, y, ux, uy, rot } = acroPlaats(hoek);
      // DFC-ring met jonge RNA-draadjes die van de FC-grens naar buiten wijzen (hier wordt het RNA gemaakt)
      fc += `<circle cx="${cx}" cy="${cy}" r="${R_DFC}" fill="#5a6f9e"/>`;
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * 6.283 + .15, l = 8 + (i % 2) * 4;
        const x0 = cx + (R_FC + 1) * Math.cos(a), y0 = cy + (R_FC + 1) * Math.sin(a), x1 = cx + (R_FC + l) * Math.cos(a), y1 = cy + (R_FC + l) * Math.sin(a);
        fc += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="#bfeee2" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
      }
      fc += `<circle cx="${cx}" cy="${cy}" r="${R_FC}" fill="#9fb3d9"/>`;
      // rDNA: van de p-arm naar de eenheid, dan als golvende lus (de herhalingen) rond in het FC
      const px = x - ux * 16, py = y - uy * 16;
      const a0 = Math.atan2(py - cy, px - cx), rr = 19, ring = [];
      for (let k = 0; k <= 64; k++) { const a = a0 + k / 64 * 6.0; const rk = rr - 8 * k / 64; ring.push(`${f1(cx + rk * Math.cos(a))},${f1(cy + rk * Math.sin(a))}`); }
      fc += `<path d="M${f1(px)},${f1(py)} L${ring.join(' L')}" stroke="${C.rrna}" stroke-width="4.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
      // chromosoom: p-arm (kort) – centromeer – q-arm (lang), in lokale coördinaten met +x naar buiten
      chr += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})">` +
        `<rect x="-17" y="-10" width="22" height="20" rx="10" fill="${C.dna}"/>` +
        `<rect x="9" y="-12" width="66" height="24" rx="12" fill="${C.dna}"/>` +
        `<circle cx="7" cy="0" r="6" fill="#27457e"/></g>` +
        K(txt(x + ux * 40 + (uy > .3 ? -uy : uy) * 30, y + uy * 40 - (uy > .3 ? -ux : ux) * 30 + 7, n, C.dna2, 20, 'middle', 700));
    });

    // --- Miller-paneel ---
    let mil = panel(720, 90, 870, 330, T2('rDNA en Pol I', 'rDNA and Pol I'), '#2a3a60', 22);
    mil += `<line x1="740" y1="${TREE.y}" x2="1570" y2="${TREE.y}" stroke="${C.dna}" stroke-width="5"/>`;
    // tweede (en derde, gedeeltelijk) eenheid
    [[TREE.x0, TREE.x1], [1300, 1570]].forEach(([a, b], k) => {
      mil += `<rect x="${a}" y="${TREE.y - 7}" width="${b - a}" height="14" rx="5" fill="${C.rrna}" opacity=".85"/>`;
    });
    mil += `<path d="M${TREE.x0},${TREE.y + 30} v10 H${TREE.x1} v-10" stroke="${C.rrna}" stroke-width="2" fill="none"/>` + txt((TREE.x0 + TREE.x1) / 2, TREE.y + 62, T2('getranscribeerde eenheid ~13 kb', 'transcribed unit ~13 kb'), C.rrna, 16);
    mil += `<path d="M${TREE.x1 + 4},${TREE.y + 30} v10 H1296 v-10" stroke="${C.muted}" stroke-width="2" fill="none"/>` + txt((TREE.x1 + 1296) / 2, TREE.y + 62, T2('spacer (IGS) ~30 kb', 'spacer (IGS) ~30 kb'), C.muted, 16);
    mil += `<path d="M${TREE.x0},${TREE.y + 86} v10 H1296 v-10" stroke="#fff" stroke-width="2" fill="none"/>` + txt((TREE.x0 + 1296) / 2, TREE.y + 118, T2('één herhaling ≈ 43–45 kb · honderden kopieën', 'one repeat ≈ 43–45 kb · hundreds of copies'), '#fff', 16);
    mil += `<path d="M${TREE.x0 - 4},${TREE.y - 20} v-24 h40" stroke="#fff" stroke-width="3" fill="none" marker-end="url(#arrow)"/>` + txt(TREE.x0 - 8, TREE.y - 62, T2('promoter', 'promoter'), '#fff', 15, 'start');

    // --- 47S-paneel ---
    let pre = panel(720, 450, 870, 420, T2('47S pre-rRNA → subeenheden', '47S pre-rRNA → subunits'), '#2a3a60', 22);
    let x = PRE.x0;
    const segs = [];
    SEG.forEach(([n, w, c]) => { segs.push([x, x + w, n, c]); x += w; });
    pre += `<g id="nl-47s">`;
    segs.forEach(([a, b, n, c]) => { pre += `<rect x="${a}" y="${PRE.y - 18}" width="${b - a}" height="36" fill="${c}" stroke="#0a1224" stroke-width="2"/>` + (n === '18S' || n === '28S' ? K : h => h)(txt((a + b) / 2, PRE.y + (n.length > 4 || b - a < 50 ? 46 : 6), n, n.includes('S') && !n.includes('ETS') && !n.includes('ITS') && b - a >= 50 ? '#0a1224' : '#fff', n.length > 4 || b - a < 50 ? 14 : 17, 'middle', 700)); });
    pre += txt(PRE.x0 - 14, PRE.y + 6, "5′", C.text, 16, 'end') + txt(x + 14, PRE.y + 6, "3′", C.text, 16, 'start') + txt(PRE.x0, PRE.y - 56, '47S pre-rRNA (~13 kb)', C.rrna, 17, 'start', 700);
    pre += txt(PRE.x0 + 300, PRE.y - 56, T2('grijs = opvulstukken (ETS, ITS): worden weggeknipt', 'grey = spacers (ETS, ITS): cut out'), '#9aa8c4', 16, 'start', 600);
    pre += `</g><g id="nl-mods"></g>`;
    pre += `<g id="nl-prod"></g>`;
    return svgOpen() + `
    <g id="nl-left">
      ${nuc}${gc}${fc}
      <!-- chromosomen ná de nucleolus: anders verdwijnt de groene NOR-stippellijn achter het lichaam waar ze net in steekt -->
      <g id="nl-chr" data-node="chromosoom" data-color="${C.dna}" data-label="${T2('Acrocentrische chromosomen (NOR)', 'Acrocentric chromosomes (NOR)')}">${chr}<circle data-anchor="chromosoom" cx="125" cy="295" r="1" fill="none"/></g>
      <g id="nl-lab"></g><g id="nl-fun"></g>
      <g id="nl-zoom"><rect x="${FCS[3][0] - 56}" y="${FCS[3][1] - 56}" width="112" height="112" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/>
      <path d="M${FCS[3][0] + 56},${FCS[3][1] - 56} L720,90 M${FCS[3][0] + 56},${FCS[3][1] + 56} L720,420" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 5" opacity=".4"/></g>
    </g>
    <g id="nl-envelope">
      <g data-node="kernimport" data-color="${C.prot}" data-nolabel>${kernEnvelop(ENV, { closed: false, poriën: [.3, .576], poreW: 58, w: 11, gap: 11, binnen: -1, s: 1.1 })}</g>
      <g id="nl-envlab">${txt(575, 700, T2('kernenvelop · kernporie', 'nuclear envelope · pore'), C.muted, 15, 'start')}</g>
      ${txt(150, 800, T2('cytoplasma ↓', 'cytoplasm ↓'), C.muted, 15)}
    </g>
    <g data-node="ribogenese" data-color="${C.rrna}" data-label="${T2('Ribosoombiogenese', 'Ribosome biogenesis')}"><g id="nl-exp"></g><circle data-anchor="ribogenese" cx="130" cy="560" r="1" fill="none"/></g>
    <g data-node="polymerasen" data-color="${C.prot}" data-label="${T2('RNA-polymerase I', 'RNA polymerase I')}" data-nolabel id="nl-mil">${mil}<g id="nl-tree"></g></g>
    <g data-node="ribosoom" data-color="${C.rrna}" data-label="${T2('Ribosoom', 'Ribosome')}" id="nl-pre">${pre}<circle data-anchor="ribosoom" cx="1048" cy="800" r="1" fill="none"/></g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    let lx = 0;
    return {
      update(t, s) {
        const { step, p } = s;
        // labels van de compartimenten
        const lop = step === 1 ? ease(sub(p, .1, .4)) : 0;   // in het overzicht staan de zones in de legende
        /* zone-labels rechts naast de nucleolus (de panelen zijn hier nog verborgen), lijntje naar één eenheid */
        const [ux0, uy0] = FCS[3];
        const zone = (x, y, col, main, abbr) => `<rect x="${x - 150}" y="${y - 29}" width="300" height="58" rx="14" fill="${col}" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`
          + K(txt(x, y - 3, main, '#fff', 18, 'middle', 700)) + K(txt(x, y + 18, abbr, '#dfe7fb', 13, 'middle', 600));
        const wijs = (x0, y0, x1, y1) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${x1}" y2="${y1}" stroke="#fff" stroke-width="2"/><circle cx="${f1(x0)}" cy="${f1(y0)}" r="4" fill="#fff"/>`;
        /* pijlen van binnen naar buiten (eenheid van chromosoom 13): het RNA ontstaat in het centrum en schuift naar buiten */
        const [ax, ay] = FCS[4], pijl = a => { const c = Math.cos(a), s2 = Math.sin(a); return `<line x1="${f1(ax + (R_FC - 4) * c)}" y1="${f1(ay + (R_FC - 4) * s2)}" x2="${f1(ax + (R_DFC + 46) * c)}" y2="${f1(ay + (R_DFC + 46) * s2)}" stroke="#fff" stroke-width="3.5" marker-end="url(#arrow)"/>`; };
        const fl = step === 1 ? ease(sub(p, .4, .9)) : 0;
        $('nl-lab').innerHTML = lop > .01 ? `<g opacity="${f1(lop)}">` +
          wijs(ux0 + 8, uy0 - 10, 690, 260) + zone(845, 260, '#6f82ad', T2('binnen: RNA maken', 'inside: making RNA'), T2('fibrillair centrum (FC)', 'fibrillar centre (FC)')) +
          wijs(ux0 + 33, uy0 + 33, 690, 400) + zone(845, 400, '#4a5d8a', T2('midden: bijwerken', 'middle: modifying'), T2('dicht fibrillair deel (DFC)', 'dense fibrillar part (DFC)')) +
          wijs(580, 470, 690, 540) + zone(845, 540, '#2f4677', T2('buiten: in elkaar zetten', 'outside: assembling'), T2('granulair deel (GC)', 'granular part (GC)')) +
          `<g opacity="${f1(fl)}">${pijl(.15)}${pijl(-.6)}</g>` + '</g>' : '';
        /* stap 1: de functie — wat gaat erin (rDNA, ribosoomeiwitten) en wat komt eruit (ribosoomdelen naar het cytoplasma) */
        const fo0 = step === 0 ? ease(sub(p, .2, .45)) : 0;
        if (fo0 > .01) {
          const tag = (x, y, nr, main, x0, y0, w = 300) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${x}" y2="${y}" stroke="#fff" stroke-width="2"/><circle cx="${f1(x0)}" cy="${f1(y0)}" r="4" fill="#fff"/>` +
            `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="48" rx="24" fill="#1b2a4a" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>` +
            `<circle cx="${x - w / 2 + 26}" cy="${y}" r="15" fill="${C.rrna}"/>` + K(txt(x - w / 2 + 26, y + 6, nr, '#0a1224', 17, 'middle', 800)) + K(txt(x + 14, y + 6, main, '#fff', 18, 'middle', 700));
          const sub60 = (x, y) => eiwit(x, y, 19, 13, '#1fa38a', { seed: 60, bumps: .08 }) + eiwit(x + 18, y - 9, 6, 5, C.prot, { seed: 6 }) + eiwit(x - 19, y + 5, 6, 5, C.prot, { seed: 7 });
          const sub40 = (x, y) => eiwit(x, y, 13, 10, C.rrna, { seed: 40, bumps: .08 }) + eiwit(x + 12, y - 8, 5, 4, C.prot, { seed: 3 });
          let fh = `<g opacity="${f1(fo0)}">`;
          // uit: twee losse ribosoomdelen op weg naar de rechter porie
          fh += sub60(452, 612) + sub40(430, 670);
          fh += `<path d="M470,560 Q448,600 ${PORE_EX[0] + 2},${PORE_EX[1] - 22}" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="2 7" stroke-linecap="round" marker-end="url(#arrow)" opacity=".8"/>`;
          // in: ribosoomeiwitten (gemaakt in het cytoplasma) door de linker porie naar de nucleolus
          [[232, 776], [240, 734], [256, 692], [276, 650], [294, 610]].forEach(([x, y], k) => { fh += eiwit(x, y, 7, 6, C.prot, { seed: 30 + k }); });
          fh += `<path d="M250,705 Q272,655 304,586" stroke="${C.prot}" stroke-width="3" fill="none" stroke-dasharray="2 7" stroke-linecap="round" marker-end="url(#arrow)" opacity=".9"/>`;
          fh += tag(850, 250, '1', T2('ribosoom-RNA maken', 'making ribosomal RNA'), FCS[3][0] + 10, FCS[3][1] - 8) +
            tag(850, 420, '2', T2('eiwitten erbij: bouwen', 'adding proteins: building'), 575, 455) +
            tag(800, 620, '3', T2('ribosoomdelen naar buiten', 'ribosome parts go out'), 470, 612) +
            tag(60, 668, '+', T2('ribosoomeiwitten komen binnen', 'ribosomal proteins come in'), 262, 680, 350);
          $('nl-fun').innerHTML = fh + '</g>';
        } else $('nl-fun').innerHTML = '';
        // niet-centrale delen ver genoeg dimmen (< 0,3) zodat wat half buiten de camera valt niet als afgesneden figuur oogt
        $('nl-left').setAttribute('opacity', step === 4 || step === 5 ? 0 : step >= 2 && step <= 3 ? .2 : 1);   // bij het 47S-paneel geen resten van de kern links
        $('nl-chr').setAttribute('opacity', step === 1 || step === 6 ? .2 : 1);
        $('nl-envelope').setAttribute('opacity', step === 4 || step === 5 ? 0 : step >= 2 && step <= 3 ? .2 : 1);
        $('nl-envlab').setAttribute('opacity', step === 0 ? 0 : 1);   // in het overzicht valt dit label achter de ondertitel
        // panelen pas tonen als ze aan de beurt zijn (geen vaag spookpaneel op de achtergrond)
        $('nl-mil').setAttribute('opacity', step === 2 || step === 3 || step === 7 ? 1 : 0);
        $('nl-pre').setAttribute('opacity', step === 4 || step === 5 || step === 7 ? 1 : 0);
        $('nl-zoom').setAttribute('opacity', step >= 2 ? 1 : 0);

        // kerstboom: Pol I met groeiende transcripten (lengte ∝ afstand tot de promoter)
        let tr = '';
        const nPol = 22, grow = step === 3 ? ease(sub(p, 0, .6)) : step > 3 ? 1 : step === 2 ? 0 : 1;
        for (let i = 0; i < nPol; i++) {
          const u = (i + .5) / nPol, x = lerp(TREE.x0 + 8, TREE.x1 - 8, u * grow);
          if (u > grow + .001) continue;
          const len = 10 + 120 * u * grow;
          tr += `<path d="M${f1(x)},${TREE.y - 6} q${f1(-len * .12)},${f1(-len * .5)} 0,${f1(-len)}" stroke="${C.rrna}" stroke-width="2.4" fill="none"/>` +
            `<circle cx="${f1(x)}" cy="${f1(TREE.y - len)}" r="${f1(2 + 3 * u)}" fill="${C.rrna}"/>` +
            `<circle cx="${f1(x)}" cy="${TREE.y}" r="5.5" fill="${C.prot}" stroke="#0a1224" stroke-width="1.5"/>`;
        }
        if (step === 3) tr += `<g opacity="${f1(sub(p, .5, .8))}"><line x1="${TREE.x1 + 34}" y1="${TREE.y - 30}" x2="${TREE.x1 - 6}" y2="${TREE.y - 6}" stroke="${C.prot}" stroke-width="2"/>${txt(TREE.x1 + 38, TREE.y - 30, 'Pol I', C.prot, 20, 'start', 700)}</g>`;
        $('nl-tree').innerHTML = tr;

        // snoRNP-modificaties op het 47S
        let mods = '';
        /* snoRNP = gids-RNA + eiwitten, tegen de onderkant van de balk: het gids-stuk paart met het rRNA (streepjes = basenparen)
           precies onder de plek die het merkt (grotere speld erboven); de rest van het snoRNA zit in de eiwitten */
        const yb = PRE.y + 18;
        const snoRNP = (x, col, lab, seed) => {
          let bp = ''; for (let k = -24; k <= 24; k += 8) bp += `<line x1="${x + k}" y1="${yb}" x2="${x + k}" y2="${yb + 5}" stroke="${col}" stroke-width="2"/>`;
          return `<line x1="${x}" y1="${PRE.y - 18}" x2="${x}" y2="${PRE.y - 34}" stroke="${col}" stroke-width="3"/><circle cx="${x}" cy="${PRE.y - 38}" r="6" fill="${col}" stroke="#fff" stroke-width="1.5"/>` +
            bp + `<path d="M${x - 30},${yb + 7} H${x + 22} C${x + 46},${yb + 7} ${x + 44},${yb + 44} ${x + 14},${yb + 44}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
            eiwit(x - 4, yb + 44, 34, 18, C.prot, { seed, bumps: .1 }) + eiwit(x + 30, yb + 30, 13, 11, C.prot2, { seed: seed + 9 }) +
            txt(x + 52, yb + 52, lab[0], C.text, 17, 'start', 700) + txt(x + 52, yb + 72, lab[1], '#b9c4dc', 14, 'start', 600);
        };
        const mk = step === 4 ? ease(sub(p, .3, .8)) : step > 4 && step < 7 ? 1 : step === 7 ? 1 : 0;
        if (mk > .01) {
          const rr = rng(12);
          for (let i = 0; i < 26; i++) {
            const seg = rr() < .4 ? SEG[1] : rr() < .5 ? SEG[5] : SEG[3];
            let x0 = PRE.x0; for (const sg of SEG) { if (sg === seg) break; x0 += sg[1]; }
            const x = x0 + 6 + rr() * (seg[1] - 12), me = rr() < .55;
            mods += `<g opacity="${f1(mk * (i / 26 < mk ? 1 : 0))}"><line x1="${f1(x)}" y1="${PRE.y - 18}" x2="${f1(x)}" y2="${PRE.y - 30}" stroke="${me ? C.trna : '#ff8a8a'}" stroke-width="2"/><circle cx="${f1(x)}" cy="${PRE.y - 33}" r="3.5" fill="${me ? C.trna : '#ff8a8a'}"/></g>`;
          }
          mods += `<g opacity="${f1(step === 4 ? mk : step === 5 ? 1 - ease(sub(p, 0, .3)) : 0)}">${snoRNP(900, C.trna, [T2('gids-RNA', 'guide RNA'), T2('zet een methylgroep (box C/D)', 'adds a methyl group (box C/D)')], 41)}${snoRNP(1205, '#ff8a8a', [T2('gids-RNA', 'guide RNA'), T2('verbouwt een U tot Ψ (box H/ACA)', 'turns a U into Ψ (box H/ACA)')], 42)}</g>`;
        }
        $('nl-mods').innerHTML = mods;

        // producten
        let pr = '';
        const cut = step === 5 ? ease(sub(p, .05, .45)) : step > 5 ? 1 : 0;
        if (cut > .01) {
          /* de geknipte rRNA's zakken (p .5–.9) in hun deeltje: 18S in pre-40S, 5.8S + 28S + 5S in pre-60S, met de eiwitten eromheen */
          const as = step === 5 ? ease(sub(p, .5, .9)) : 1;
          const bar = (x0, y0, w0, x1, w1, col, lab, fs, keep) => {
            const x = lerp(x0, x1, as), w = lerp(w0, w1, as), y = lerp(740, 802, as), h = lerp(32, 20, as);
            return `<rect x="${f1(x)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="${col}" stroke="#0a1224" stroke-width="1.5"/>` +
              (keep ? K : s => s)(txt(x + w / 2, y + fs * .36, lab, '#0a1224', fs, 'middle', 700));
          };
          pr += `<g opacity="${f1(as)}">` +
            eiwit(885, 818, 82, 36, C.rrna, { seed: 40, bumps: .07 }) + eiwit(808, 842, 13, 10, C.prot, { seed: 3 }) + eiwit(962, 838, 12, 10, C.prot, { seed: 4 }) + eiwit(890, 784, 12, 9, C.prot, { seed: 8 }) +
            eiwit(1255, 818, 126, 38, '#1fa38a', { seed: 60, bumps: .07 }) + eiwit(1140, 800, 13, 10, C.prot, { seed: 5 }) + eiwit(1372, 804, 13, 10, C.prot, { seed: 6 }) + eiwit(1265, 852, 12, 10, C.prot, { seed: 7 }) + eiwit(1210, 781, 11, 9, C.prot, { seed: 9 }) + '</g>';
          pr += `<g opacity="${f1(cut)}">` +
            bar(800, 740, 170, 830, 110, C.rrna, '18S', lerp(17, 14, as), true) +
            bar(1060, 740, 40, 1160, 30, '#7fe0c8', '5.8S', lerp(12, 10, as)) +
            bar(1110, 740, 290, 1194, 140, '#1fa38a', '28S', lerp(17, 14, as), true) +
            bar(1410, 740, 36, 1338, 24, '#bfeee2', '5S', lerp(13, 11, as)) +
            txt(lerp(1454, 1392, as), lerp(745, 790, as), T2('(Pol III, chr 1)', '(Pol III, chr 1)'), C.muted, 13, 'start') + '</g>';
          pr += `<g opacity="${f1(as)}">` + K(txt(885, 841, 'pre-40S', '#fff', 20, 'middle', 700)) + K(txt(1255, 843, 'pre-60S', '#fff', 20, 'middle', 700)) +
            txt(1500, 836, T2('+ ~80 ribosomale', '+ ~80 ribosomal'), C.muted, 15) + txt(1500, 856, T2('eiwitten (import)', 'proteins (imported)'), C.muted, 15) + '</g>';
        }
        $('nl-prod').innerHTML = pr;
        $('nl-pre').querySelectorAll('#nl-47s text, #nl-prod text').forEach(t => { if (+t.getAttribute('font-size') < 20) t.style.display = step === 7 ? 'none' : ''; });   // verkleind kader: te kleine labels weg

        // export: subeenheden uit het GC door de porie
        let ex = '';
        const ek = step === 6 ? sub(p, .05, .95) : step === 7 ? 1 : 0;
        if (step >= 6) {
          const crm = [];
          [[0, 'pre-40S', 22, C.rrna, 365], [.35, 'pre-60S', 30, '#1fa38a', 475]].forEach(([d, n, rr0, c, xe]) => {
            const k = clamp((ek - d) / .6);
            const pts = [[455, 575], [432, 660], [420, 726], [xe, 790]];   // na de porie uit elkaar
            const seg = Math.min(2.999, k * 3), i = Math.floor(seg), f = seg - i;
            const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
            const lo = step === 7 ? 1 : clamp(1 - sub(k, .22, .3) + sub(k, .85, .95));   // naam niet tonen tijdens de doortocht door de porie (zou op het membraan staan)
            const kl = n === 'pre-40S', rx = kl ? 22 : 27;   // kleine en grote subeenheid apart, elk smal genoeg voor de porie
            /* exportine CRM1 houdt het deeltje vast tijdens de doortocht en laat in het cytoplasma los */
            const cx = x + rx * .72, cy = y - (kl ? 13 : 19) * .8, co = step === 6 ? 1 - sub(k, .9, 1) : 0;
            if (co > .01 && k > 0) crm.push([cx, cy, k]);
            ex += `<g opacity="${f1(k > 0 && k < 1 ? 1 : step === 7 ? 1 : k >= 1 ? .8 : 0)}">${eiwit(x, y, rx, kl ? 13 : 19, c, { seed: kl ? 40 : 60, bumps: .08 })}${eiwit(cx, cy, 13, 10, C.prot2, { seed: kl ? 21 : 22, op: co, bumps: .1 })}<g opacity="${f1(lo)}">${kl ? txt(x - rx - 8, y + 5, n, '#fff', 15, 'end', 700) : txt(x + rx + 8, y + 5, n, '#fff', 15, 'start', 700)}</g></g>`;
          });
          /* label met een lijntje naar de CRM1 die nu een deeltje naar buiten brengt */
          const tg = crm.find(c => c[2] < .9) || crm[crm.length - 1];
          if (step === 6 && tg) ex += `<g opacity="${f1(sub(p, .1, .25))}"><line x1="262" y1="660" x2="${f1(tg[0] - 8)}" y2="${f1(tg[1])}" stroke="${C.prot2}" stroke-width="2"/>${txt(250, 667, T2('exporteiwit (CRM1)', 'export protein (CRM1)'), C.prot2, 18, 'end', 700)}</g>`;
        }
        $('nl-exp').innerHTML = ex;
        // overzicht (laatste stap): alleen de hoofdlabels blijven staan
        const fo = step === 7 ? f1(1 - ease(sub(p, 0, .3))) : '1';
        svg.querySelectorAll('text:not(.keep):not(.ptitle)').forEach(el => el.setAttribute('opacity', fo));
      },
    };
  },
};
