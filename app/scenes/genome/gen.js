import { C, BASE, L, T2, svgOpen, txt, mono, pill, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { ST } from './_a_kit.js';
import { eiwitPad, polII } from '../../bio.js';

/*
 * Architectuur van een typisch menselijk eiwitcoderend gen (schematisch, niet op schaal):
 * enhancer … promoter · TSS (+1) · exon 1 (5'-UTR + ATG) · intron 1 (GT…A…AG) · exon 2 · intron 2 · exon 3 (stop + 3'-UTR + AATAAA) · knipplaats
 */
const Y = 330;                                        // DNA-hoogte
const ENH = [80, 212], PROM = [300, 430], TSS = 430;
const EX = [[430, 590], [790, 930], [1130, 1400]];     // exonen (genoomcoördinaten in px)
const ATG = 520, STOP = 1250, PAS = 1350, CUT = 1400;
const YP = 520, YM = 660;                             // pre-mRNA, rijp mRNA
/* D(): detailtekst, verborgen in de overzichtsbeelden (stap 0 en 7) */
const D = h => h.replace('<text', '<text class="gn-det"');
const col = { utr: '#8fb3e8', cds: C.dna, intron: C.intron, enh: '#ffc247', prom: C.prot };
/* in RNA (pre-mRNA en rijp mRNA): oranje tinten, zoals overal in de app (DNA blauw, RNA oranje) */
const RCOL = { utr: '#d9854a', cds: C.rna };

/* rijp mRNA: exonen aan elkaar (lengtes behouden), begint bij x0 */
const MX0 = 300;
const mpos = gx => {                                   // genoom-x (in een exon) → x in het rijpe mRNA
  let acc = MX0;
  for (const [a, b] of EX) { if (gx <= b) return acc + (gx - a); acc += b - a; }
  return acc;
};

export default {
  id: 'gen',
  title: { nl: 'Architectuur van een gen', en: 'Gene structure' },
  scale: { nl: 'enkele kb tot > 1 Mb (hier niet op schaal)', en: 'a few kb to > 1 Mb (not to scale here)' },
  time: { nl: 'transcriptie van een gemiddeld gen: minuten tot uren', en: 'transcribing an average gene: minutes to hours' },
  org: { nl: 'mens (eiwitcoderend gen, Pol II)', en: 'human (protein-coding gene, Pol II)' },
  legend: [[col.enh, 'enhancer'], [col.prom, 'promoter'], [col.cds, { nl: 'coderend exon op het DNA (CDS)', en: 'coding exon on the DNA (CDS)' }], [col.utr, { nl: 'UTR op het DNA', en: 'UTR on the DNA' }], [RCOL.utr, { nl: 'UTR in het RNA', en: 'UTR in the RNA' }], [col.intron, 'intron'], [C.rna, 'RNA'], [C.cap, "5′-cap"]],
  simplified: {
    nl: 'Niet op schaal: in menselijke genen zijn intronen meestal veel langer dan exonen, en een enhancer kan tientallen tot honderden kb verder liggen (of zelfs in een intron van een ander gen). Slechts een minderheid van de promoters heeft een TATA-box; veel promoters liggen in een CpG-eiland. Genen kunnen op beide strengen liggen; hier staat de coderende streng bovenaan (5′→3′ van links naar rechts).',
    en: 'Not to scale: in human genes introns are usually much longer than exons, and an enhancer can lie tens to hundreds of kb away (or even in an intron of another gene). Only a minority of promoters has a TATA box; many promoters lie in a CpG island. Genes can lie on either strand; here the coding strand is on top (5′→3′ from left to right).' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: C.dna, t: { nl: 'DNA', en: 'DNA' }, m: ['DNA (coderende streng 5′→3′)', 'DNA (coding strand 5′→3′)', '5′', '3′'], d: { nl: 'De blauwe lijn: één streng van het DNA, van links (5′) naar rechts (3′). Het gen ligt erop als een reeks blokken.', en: 'The blue line: one strand of the DNA, from left (5′) to right (3′). The gene lies on it as a row of blocks.' },
      p: { nl: 'Coderende (sense) streng in 5′→3′-richting; de sequentie komt overeen met het mRNA (T in plaats van U).', en: 'Coding (sense) strand in 5′→3′ direction; its sequence matches the mRNA (T instead of U).' } },
    { c: col.enh, t: 'enhancer', d: { nl: 'Een schakelaar op afstand (versterker): een stukje DNA dat het gen sterker aanzet, ook al ligt het ver weg.', en: 'A switch at a distance (enhancer): a piece of DNA that turns the gene on more strongly, even though it lies far away.' },
      p: { nl: 'Distaal cis-regulatorisch element; kan tientallen tot honderden kb van de promoter liggen.', en: 'Distal cis-regulatory element; can lie tens to hundreds of kb from the promoter.' } },
    { c: '#ffc247', t: { nl: 'cohesine', en: 'cohesin' }, m: ['… tot honderden kb …', '… up to hundreds of kb …'], d: { nl: 'De gele ring houdt de lus in het DNA vast, zodat de verre schakelaar bij het begin van het gen komt.', en: 'The yellow ring holds the loop in the DNA, so the distant switch comes to the start of the gene.' },
      p: { nl: 'Cohesine stabiliseert de chromatinelus tussen enhancer en promoter.', en: 'Cohesin stabilises the chromatin loop between enhancer and promoter.' } },
    { c: C.prot, t: 'activator', d: { nl: 'Een eiwit op de schakelaar dat het gen wil aanzetten.', en: 'A protein on the switch that wants to turn the gene on.' },
      p: { nl: 'Transcriptionele activator, gebonden aan de enhancer.', en: 'Transcriptional activator, bound to the enhancer.' } },
    { c: '#6f5bd6', t: 'Mediator', d: { nl: 'Een groot eiwitcomplex dat de activator verbindt met het startcomplex op het begin van het gen.', en: 'A large protein complex that connects the activator with the start complex at the beginning of the gene.' },
      p: { nl: 'Mediator-coactivatorcomplex; overbrugt activatoren en het preinitiatiecomplex.', en: 'Mediator coactivator complex; bridges activators and the preinitiation complex.' } },
    { c: col.prom, t: 'TATAAA', m: ['hier haakt het startcomplex aan', 'the start complex hooks on here', '(TATA-box ≈ −25)', '(TATA box ≈ −25)'], d: { nl: 'Het begin van het gen (promoter). Het korte stukje TATAAA is een herkenningsplek waar het startcomplex aanhaakt.', en: 'The start of the gene (promoter). The short stretch TATAAA is a recognition site where the start complex hooks on.' },
      p: { nl: 'Kernpromoter met TATA-box (consensus TATAAA, ≈ −25 t.o.v. de TSS); slechts een minderheid van de menselijke promoters heeft er één.', en: 'Core promoter with TATA box (consensus TATAAA, ≈ −25 relative to the TSS); only a minority of human promoters has one.' } },
    { c: '#7a62e0', t: 'TFIID', d: { nl: 'Een eiwitcomplex dat de herkenningsplek TATAAA vastgrijpt en het startcomplex begint op te bouwen.', en: 'A protein complex that grabs the recognition site TATAAA and starts building the start complex.' },
      p: { nl: 'Algemene transcriptiefactor TFIID; zijn subeenheid TBP bindt de TATA-box en initieert de assemblage van het preinitiatiecomplex.', en: 'General transcription factor TFIID; its TBP subunit binds the TATA box and nucleates preinitiation complex assembly.' } },
    { c: C.prot, t: 'Pol II', d: { nl: 'Het enzym dat het gen afleest en er RNA van maakt.', en: 'The enzyme that reads the gene and makes RNA from it.' },
      p: { nl: 'RNA-polymerase II, transcribeert eiwitcoderende genen.', en: 'RNA polymerase II, transcribes protein-coding genes.' } },
    { c: '#fff', t: 'TSS (+1)', d: { nl: 'Het pijltje: de plek waar het RNA begint (positie +1), en de richting waarin het gen wordt afgelezen.', en: 'The arrow: the spot where the RNA starts (position +1), and the direction in which the gene is read.' },
      p: { nl: 'Transcriptiestartplaats; posities stroomopwaarts zijn negatief.', en: 'Transcription start site; upstream positions are negative.' } },
    { c: C.text, t: 'exon', m: ['exon 1', 'exon 2', 'exon 3'], d: { nl: 'De blokken: stukken van het gen die in het uiteindelijke RNA (mRNA) blijven.', en: 'The blocks: parts of the gene that stay in the final RNA (mRNA).' },
      p: { nl: 'Exonen: segmenten die na splicing in het rijpe mRNA behouden blijven (coderend en/of UTR).', en: 'Exons: segments retained in the mature mRNA after splicing (coding and/or UTR).' } },
    { c: col.intron, t: 'intron', m: ['intron 1', 'intron 2'], d: { nl: 'De stukken tussen de blokken. Ze worden mee gekopieerd en daarna uit het RNA geknipt.', en: 'The pieces between the blocks. They are copied too and then cut out of the RNA.' },
      p: { nl: 'Intronen: getranscribeerd en daarna door het spliceosoom verwijderd.', en: 'Introns: transcribed and then removed by the spliceosome.' } },
    { c: BASE.G, t: 'GT', m: ['AG'], d: { nl: 'Knipsignalen: elk intron begint met GT en eindigt met AG. De losse A ervoor is het punt waar het knippen draait.', en: 'Cutting signals: each intron starts with GT and ends with AG. The single A before it is the point the cutting turns on.' },
      p: { nl: '5′-splitsplaats (GT), 3′-splitsplaats (AG) en vertakkingspunt-A; GT–AG geldt voor de grote meerderheid van de intronen.', en: '5′ splice site (GT), 3′ splice site (AG) and branch-point A; GT–AG applies to the vast majority of introns.' } },
    { c: col.utr, t: '5′-UTR', m: ['3′-UTR'], d: { nl: 'De dunnere stukken aan het begin en het einde: ze komen in het mRNA, maar worden geen eiwit.', en: 'The thinner parts at the start and the end: they end up in the mRNA, but do not become protein.' },
      p: { nl: 'Niet-getransleerde gebieden (UTR); bevatten o.a. regulatorische elementen voor translatie en mRNA-stabiliteit.', en: 'Untranslated regions (UTRs); contain, among others, regulatory elements for translation and mRNA stability.' } },
    { c: BASE.A, t: 'ATG', m: ['start', 'AUG'], d: { nl: 'Het startsein: hier begint de eiwitcode. In het RNA wordt het AUG.', en: 'The start signal: this is where the protein code begins. In the RNA it becomes AUG.' },
      p: { nl: 'Startcodon (AUG in het mRNA), codeert methionine.', en: 'Start codon (AUG in the mRNA), encodes methionine.' } },
    { c: BASE.T, t: 'TAA', m: ['stop', 'UAA'], d: { nl: 'Het stopsein: hier eindigt de eiwitcode. In het RNA wordt het UAA.', en: 'The stop signal: this is where the protein code ends. In the RNA it becomes UAA.' },
      p: { nl: 'Stopcodon (UAA in het mRNA); beëindigt de translatie.', en: 'Stop codon (UAA in the mRNA); terminates translation.' } },
    { c: C.rna, t: 'AATAAA', d: { nl: 'Het eindsignaal van het gen. Iets verder wordt het RNA geknipt.', en: 'The end signal of the gene. A little further on, the RNA is cut.' },
      p: { nl: 'Polyadenyleringssignaal (AAUAAA in het RNA), ~10–30 nt stroomopwaarts van de knipplaats.', en: 'Polyadenylation signal (AAUAAA in the RNA), ~10–30 nt upstream of the cleavage site.' } },
    { c: C.danger, t: { nl: 'knipplaats', en: 'cleavage site' }, d: { nl: 'De rode streep: hier wordt het RNA afgeknipt, waarna er een staart van A’s aan komt.', en: 'The red line: here the RNA is cut off, after which a tail of A’s is added.' },
      p: { nl: '3′-knipplaats van het pre-mRNA, gevolgd door polyadenylering.', en: '3′ cleavage site of the pre-mRNA, followed by polyadenylation.' } },
    { c: C.rna, t: 'pre-mRNA', m: ['pre-mRNA (primair transcript)', 'pre-mRNA (primary transcript)'], d: { nl: 'De eerste, ruwe RNA-kopie van het hele gen, nog met de intronen erin.', en: 'The first, raw RNA copy of the whole gene, still with the introns in it.' },
      p: { nl: 'Primair transcript, met exonen en intronen.', en: 'Primary transcript, containing exons and introns.' } },
    { c: C.cap, t: 'm⁷G', d: { nl: 'Het kapje op het begin van het RNA. Het beschermt het RNA en helpt het ribosoom het te vinden.', en: 'The cap on the start of the RNA. It protects the RNA and helps the ribosome find it.' },
      p: { nl: '7-Methylguanosinecap (5′–5′-trifosfaatbinding), cotranscriptioneel aangebracht.', en: '7-Methylguanosine cap (5′–5′ triphosphate linkage), added co-transcriptionally.' } },
    { c: C.muted, t: { nl: 'splicing en staart', en: 'splicing and tail' }, m: ['splicing · polyadenylatie', 'splicing · polyadenylation'], d: { nl: 'De intronen worden eruit geknipt en er komt een staart van A’s aan het einde.', en: 'The introns are cut out and a tail of A’s is added at the end.' },
      p: { nl: 'Pre-mRNA-processing: splicing en 3′-polyadenylering.', en: 'Pre-mRNA processing: splicing and 3′ polyadenylation.' } },
    { c: C.rna, t: { nl: 'rijp mRNA', en: 'mature mRNA' }, m: ['coderende sequentie (CDS)', 'coding sequence (CDS)'], d: { nl: 'Het afgewerkte RNA: alleen de blokken, met kapje en staart. Het dikke middenstuk is de eiwitcode.', en: 'The finished RNA: only the blocks, with cap and tail. The thick middle part is the protein code.' },
      p: { nl: 'Rijp mRNA: 5′-cap, 5′-UTR, coderende sequentie (AUG→stop), 3′-UTR en poly(A)-staart.', en: 'Mature mRNA: 5′ cap, 5′ UTR, coding sequence (AUG→stop), 3′ UTR and poly(A) tail.' } },
    { c: C.rna, t: 'poly(A)', m: ['A'], d: { nl: 'De staart van A’s achteraan het mRNA. Hij beschermt het RNA.', en: 'The tail of A’s at the end of the mRNA. It protects the RNA.' },
      p: { nl: 'Poly(A)-staart, bij de mens doorgaans ~200 nt bij synthese.', en: 'Poly(A) tail, typically ~200 nt in humans when synthesised.' } },
  ],
  steps: [
    ST(8000, FULL, 'Wat is een gen?', 'What is a gene?',
      'Een gen is een stuk DNA dat naar RNA wordt gekopieerd, plus de stukken die dat regelen.',
      'A gene is a stretch of DNA that is copied into RNA, plus the parts that control this.'),
    ST(8500, cam(290, 250, 720), 'Een schakelaar op afstand', 'A switch at a distance',
      'Een schakelaar (enhancer) kan ver van het gen liggen. Een lus in het DNA brengt hem bij het begin van het gen.',
      'A switch (enhancer) can lie far from the gene. A loop in the DNA brings it to the start of the gene.'),
    ST(8000, cam(320, 350, 660), 'Hier begint het gen', 'This is where the gene starts',
      'Aan het begin (de promoter) gaat het enzym dat RNA maakt klaarstaan. Het RNA begint op positie +1.',
      'At the start (the promoter) the enzyme that makes RNA gets ready. The RNA begins at position +1.'),
    ST(8500, cam(880, 330, 1200), 'Stukken die blijven en gaan', 'Parts that stay and go',
      'Exonen blijven in het mRNA; de stukken ertussen (intronen) worden er later uitgeknipt.',
      'Exons stay in the mRNA; the pieces in between (introns) are cut out later.'),
    ST(8500, cam(880, 330, 1200), 'Waar het eiwit in staat', 'Where the protein is written',
      'De eiwitcode loopt van het startsein ATG tot een stopsein. De stukken ervoor en erna worden geen eiwit.',
      'The protein code runs from the start signal ATG to a stop signal. The parts before and after do not become protein.'),
    ST(8000, cam(1270, 330, 600), 'Het einde van het gen', 'The end of the gene',
      'Het signaal AATAAA geeft het einde aan. Iets verder wordt het RNA geknipt en krijgt het een staart van A’s.',
      'The signal AATAAA marks the end. A little further on, the RNA is cut and gets a tail of A’s.'),
    ST(9000, cam(800, 530, 1300), 'Van ruw RNA naar mRNA', 'From raw RNA to mRNA',
      'Het RNA kreeg al tijdens het maken een kapje. Nu gaan de intronen eruit en komt er een A-staart aan.',
      'The RNA already got a cap while it was being made. Now the introns are cut out and a poly(A) tail is added.'),
    ST(7000, FULL, 'Klaar om af te lezen', 'Ready to be read',
      'Dit geheel leest het enzym dat RNA maakt. Hierna: het gen wordt aangezet en afgelezen.',
      'This whole unit is read by the enzyme that makes RNA. Next: the gene is switched on and read.'),
  ],
  svg() {
    // exonblokken op het DNA: UTR-deel dunner, CDS-deel dik
    const block = (a, b, y, h, c) => `<rect x="${a}" y="${y - h / 2}" width="${b - a}" height="${h}" rx="5" fill="${c}"/>`;
    const exonSVG = (y, sc = 1, xmap = x => x, pal = col) => {
      let s = '';
      EX.forEach(([a, b], i) => {
        const A = xmap(a), B = xmap(b);
        const cA = xmap(Math.max(a, ATG)), cB = xmap(Math.min(b, STOP));
        if (a < ATG) s += block(A, Math.min(B, xmap(Math.min(b, ATG))), y, 30 * sc, pal.utr);
        if (b > STOP) s += block(Math.max(A, xmap(Math.max(a, STOP))), B, y, 30 * sc, pal.utr);
        if (cB > cA) s += block(cA, cB, y, 46 * sc, pal.cds);
      });
      return s;
    };
    // --- DNA ---
    let dna = `<line id="gn-dnaL" x1="40" y1="${Y}" x2="${ENH[0]}" y2="${Y}" stroke="${C.dna}" stroke-width="6"/><line x1="${PROM[0] - 6}" y1="${Y}" x2="1560" y2="${Y}" stroke="${C.dna}" stroke-width="6"/>`;   // coderende streng = C.dna (zoals promoter, transcriptie, rnapol)
    dna += txt(40, Y - 28, "5′", C.text, 18, 'start') + txt(1560, Y - 28, "3′", C.text, 18, 'end');
    // intronen (lijn + GT/AG)
    let intr = '';
    [[EX[0][1], EX[1][0]], [EX[1][1], EX[2][0]]].forEach(([a, b], i) => {
      intr += `<line x1="${a}" y1="${Y}" x2="${b}" y2="${Y}" stroke="${col.intron}" stroke-width="10"/>` + txt((a + b) / 2, Y - 24, `intron ${i + 1}`, col.intron, 21, 'middle', 700);
      intr += `<g id="gn-gtag${i}">` + mono(a + 22, Y + 44, 'GT', BASE.G, 20) + mono(b - 22, Y + 44, 'AG', BASE.A, 20) + mono(b - 62, Y + 44, 'A', '#fff', 16) +
        `<line x1="${b - 62}" y1="${Y + 24}" x2="${b - 62}" y2="${Y + 8}" stroke="#fff" stroke-width="2"/></g>`;
    });
    const exons = exonSVG(Y) + EX.map(([a, b], i) => txt((a + b) / 2 + (i === 0 ? 20 : 0), Y - 38, `exon ${i + 1}`, C.text, 21, 'middle', 700)).join('');
    // --- pre-mRNA ---
    let pre = `<line x1="${TSS}" y1="${YP}" x2="${CUT}" y2="${YP}" stroke="${C.rna}" stroke-width="5"/>`;
    [[EX[0][1], EX[1][0]], [EX[1][1], EX[2][0]]].forEach(([a, b]) => { pre += `<line x1="${a}" y1="${YP}" x2="${b}" y2="${YP}" stroke="${col.intron}" stroke-width="8" opacity=".85"/>`; });
    pre += exonSVG(YP, .7, x => x, RCOL);
    pre += `<circle cx="${TSS - 18}" cy="${YP}" r="18" fill="${C.cap}" stroke="${C.rna}" stroke-width="2"/>` + D(txt(TSS - 18, YP + 5, 'm⁷G', '#3a1a05', 13, 'middle', 800));
    pre += txt(TSS - 46, YP + 6, "5′", C.text, 16, 'end') + txt(CUT + 16, YP + 6, "3′", C.text, 16, 'start');
    pre += txt(TSS + 10, YP - 36, T2('pre-mRNA (primair transcript)', 'pre-mRNA (primary transcript)'), C.rna, 21, 'start', 700);
    // --- rijp mRNA ---
    const mEnd = mpos(CUT);
    let mat = `<line x1="${MX0}" y1="${YM}" x2="${mEnd}" y2="${YM}" stroke="${C.rna}" stroke-width="5"/>` + exonSVG(YM, .7, mpos, RCOL);
    mat += `<circle cx="${MX0 - 18}" cy="${YM}" r="18" fill="${C.cap}" stroke="${C.rna}" stroke-width="2"/>` + D(txt(MX0 - 18, YM + 5, 'm⁷G', '#3a1a05', 13, 'middle', 800));
    for (let i = 0; i < 9; i++) mat += mono(mEnd + 14 + i * 16, YM + 7, 'A', C.rna, 18);
    mat += txt(MX0 - 48, YM + 6, "5′", C.text, 16, 'end') + txt(mEnd + 164, YM + 6, "3′", C.text, 16, 'start');
    mat += txt(mpos(ATG) + 60, YM - 36, T2('rijp mRNA', 'mature mRNA'), C.rna, 21, 'start', 700);
    // bracketlabels onder het rijpe mRNA
    const br = (a, b, lbl, c) => `<path d="M${a},${YM + 36} v10 H${b} v-10" stroke="${c}" stroke-width="2" fill="none"/>` + D(txt((a + b) / 2, YM + 70, lbl, c, 17));
    mat += br(MX0, mpos(ATG), "5′-UTR", RCOL.utr) + br(mpos(ATG), mpos(STOP), T2('coderende sequentie (CDS)', 'coding sequence (CDS)'), C.rna) + br(mpos(STOP), mEnd, "3′-UTR", RCOL.utr) + br(mEnd + 6, mEnd + 150, 'poly(A)', C.rna);
    mat += D(mono(mpos(ATG) + 22, YM - 32, 'AUG', BASE.A, 16)) + D(mono(mpos(STOP) - 22, YM - 32, 'UAA', BASE.T, 16));

    return svgOpen() + `
    <g id="gn-dna">
      ${dna}
      <g id="gn-loop"></g>
      <g data-node="genregulatie" data-color="${col.enh}" data-label="${T2('Enhancer → genregulatie', 'Enhancer → gene regulation')}">
        <g id="gn-enh">${`<rect x="${ENH[0]}" y="${Y - 20}" width="${ENH[1] - ENH[0]}" height="40" rx="10" fill="#4a3d1c" stroke="${col.enh}" stroke-width="3"/>`}${txt((ENH[0] + ENH[1]) / 2, Y + 7, 'enhancer', '#fff', 21, 'middle', 700)}
        <circle id="gn-enhA" data-anchor="genregulatie" cx="${(ENH[0] + ENH[1]) / 2}" cy="${Y - 52}" r="1" fill="none"/></g>   <!-- boven het DNA: niet tegen het promoterlabel eronder -->
      </g>
      <g data-node="promoter" data-color="${col.prom}" data-label="${T2('Promoter', 'Promoter')}">
        <rect x="${PROM[0]}" y="${Y - 22}" width="${PROM[1] - PROM[0]}" height="44" rx="10" fill="#2e2556" stroke="${col.prom}" stroke-width="3"/>
        <g id="gn-tata">${mono(365, Y + 6, 'TATAAA', '#e2d6ff', 17)}</g>
        <circle id="gn-promA" data-anchor="promoter" cx="${(PROM[0] + PROM[1]) / 2}" cy="${Y + 84}" r="1" fill="none" data-pos="below"/>
      </g>
      <g id="gn-promlab">${txt(365, Y + 52, T2('hier haakt het startcomplex aan', 'the start complex hooks on here'), '#c9b8ff', 18, 'middle', 700)}${txt(365, Y + 76, T2('(TATA-box ≈ −25)', '(TATA box ≈ −25)'), C.muted, 15)}</g>
      <g data-node="splicing" data-color="${col.intron}" data-label="${T2('Intronen → splicing', 'Introns → splicing')}">${intr}<circle data-anchor="splicing" cx="${(EX[0][1] + EX[1][0]) / 2}" cy="${Y - 60}" r="1" fill="none"/></g>
      ${exons}
      <g id="gn-codons">
        ${mono(ATG + 22, Y + 44, 'ATG', BASE.A, 20)}${txt(ATG + 22, Y + 68, 'start', BASE.A, 15)}
        ${mono(STOP - 22, Y + 44, 'TAA', BASE.T, 20)}${txt(STOP - 22, Y + 68, 'stop', BASE.T, 15)}
        ${txt((TSS + ATG) / 2 + 12, Y + 70, "5′-UTR", col.utr, 16)}${txt((STOP + CUT) / 2 + 12, Y + 70, "3′-UTR", col.utr, 16)}
      </g>
      <g data-node="polya" data-color="${C.rna}" data-label="${T2('Poly(A)-signaal', 'Poly(A) signal')}">
        <g id="gn-pas">${mono(PAS - 16, Y + 44, 'AATAAA', C.rna, 17)}
        <path d="M${CUT + 8},${Y - 30} l0,60" stroke="${C.danger}" stroke-width="3" stroke-dasharray="5 4"/>${txt(CUT + 14, Y + 70, T2('knipplaats', 'cleavage site'), C.danger, 16, 'start')}</g>
        <circle data-anchor="polya" cx="${PAS}" cy="${Y + 84}" r="1" fill="none" data-pos="below"/>
      </g>
      <g id="gn-tss">
        <path d="M${TSS},${Y - 24} v-40 h60" stroke="#fff" stroke-width="4" fill="none" marker-end="url(#arrow)"/>${D(txt(TSS, Y - 72, 'TSS (+1)', '#fff', 17))}
      </g>
      <!-- stap 3: TFIID op de TATA-box en Pol II op de promoter, rond de startplaats (+1) -->
      <g id="gn-pic" opacity="0" data-node="rnapol" data-color="${C.prot}" data-nolabel>
        <path d="${eiwitPad(360, Y - 40, 34, 16, 77, .08)}" fill="#7a62e0" fill-opacity=".9" stroke="${C.prot}" stroke-width="2"/>${txt(360, Y - 35, 'TFIID', '#fff', 15, 'middle', 700)}
        ${polII(446, Y, 46, 36, { gul: 24, hoog: 1.6, vul: .45, achter: .55, seed: 22, label: 'Pol II', fs: 16, labelY: -32 })}<!-- app-vorm (bio.js): DNA door de geul -->
      </g>
    </g>
    <g id="gn-endrna"></g>
    <g data-node="transcriptie" data-color="${C.rna}" data-label="${T2('Transcriptie →', 'Transcription →')}" id="gn-pre">${pre}<circle data-anchor="transcriptie" cx="${CUT - 60}" cy="${YP + 30}" r="1" fill="none" data-pos="below"/></g>
    <g id="gn-arrow" data-node="rnaprocessing" data-color="${C.muted}" data-nolabel><path d="M800,${YP + 40} L800,${YM - 60}" stroke="${C.muted}" stroke-width="3" marker-end="url(#arrow)"/>${D(txt(815, (YP + YM) / 2 - 6, T2('splicing · polyadenylatie', 'splicing · polyadenylation'), C.muted, 18, 'start'))}</g>
    <g id="gn-mat" data-node="translatie" data-color="${C.rna}" data-nolabel>${mat}</g>
    <g id="gn-dnalab">${txt(800, 190, T2("DNA (coderende streng 5′→3′)", "DNA (coding strand 5′→3′)"), C.dna, 21)}</g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    return {
      update(t, s) {
        const { step, p } = s;
        // enhancer-lus in stap 1 (en blijft daarna subtiel)
        const k = step === 1 ? ease(sub(p, .15, .7)) : step > 1 ? 1 : 0;
        const dx = 60 * k, eR = ENH[1] + dx, h = 200 * k;
        $('gn-enh').setAttribute('transform', `translate(${f1(dx)} 0)`);
        $('gn-dnaL').setAttribute('x2', f1(ENH[0] + dx));
        const lp = `M${f1(eR)},${Y} C${f1(eR - 70 * k)},${f1(Y - h * 1.25)} ${f1(PROM[0] + 60 * k)},${f1(Y - h * 1.25)} ${PROM[0] - 6},${Y}`;
        let g = `<path d="${lp}" stroke="${C.dna}" stroke-width="6" fill="none"/>`;
        if (k > .05 && step === 1) g += txt((eR + PROM[0]) / 2, Y - h * .95, T2('… tot honderden kb …', '… up to hundreds of kb …'), C.muted, 16);
        if (k < .05) g += `<g stroke="${C.muted}" stroke-width="3"><line x1="246" y1="${Y - 14}" x2="238" y2="${Y + 14}"/><line x1="258" y1="${Y - 14}" x2="250" y2="${Y + 14}"/></g>`;
        if (k > .05) {
          g += `<ellipse cx="${f1((eR + PROM[0]) / 2)}" cy="${Y - 34}" rx="${f1(10 + (PROM[0] - eR) / 2 + 8)}" ry="11" fill="none" stroke="#ffc247" stroke-width="5" opacity="${f1(k)}"/>`;
          if (step === 1) g += txt((eR + PROM[0]) / 2 - 40, Y - 62, T2('cohesine', 'cohesin'), '#ffc247', 15, 'end');
          const mo = step === 1 ? sub(p, .55, .8) : 0;
          // activator op de enhancer; Mediator overbrugt enhancer en promoter (raakt beide)
          if (mo > .01) g += `<g opacity="${f1(mo)}"><path d="${eiwitPad((ENH[0] + ENH[1]) / 2 + dx + 4, Y + 38, 52, 17, 1117, .08)}" fill="rgba(155,123,255,.75)" stroke="${C.prot}" stroke-width="2"/>${txt((ENH[0] + ENH[1]) / 2 + dx + 4, Y + 44, 'activator', '#fff', 15, 'middle', 700)}` +
            `<path d="${eiwitPad(PROM[0] + 22, Y + 40, 56, 22, 1114, .07)}" fill="rgba(111,91,214,.85)" stroke="#6f5bd6" stroke-width="2"/>${txt(PROM[0] + 22, Y + 46, 'Mediator', '#fff', 17, 'middle', 700)}</g>`;
        }
        $('gn-loop').innerHTML = g;
        /* stap 5 (einde van het gen): het RNA dat Pol II van dit stuk maakt, boven het DNA. Na AAUAAA wordt het geknipt
           (rode streep, recht boven de knipplaats op het DNA); het stuk erna wordt afgebroken en aan het nieuwe 3′-uiteinde
           komt de staart van A's (poly(A)-polymerase) */
        let er = '';
        if (step === 5) {
          const YR = Y - 96, kR = ease(sub(p, .12, .35)), kc = ease(sub(p, .4, .55)), nA = Math.floor(sub(p, .55, .9) * 8.999);
          er += `<g opacity="${f1(kR)}">` + `<line x1="980" y1="${YR}" x2="${EX[2][0]}" y2="${YR}" stroke="${col.intron}" stroke-width="7" stroke-linecap="round"/>` +
            `<line x1="${EX[2][0]}" y1="${YR}" x2="${CUT}" y2="${YR}" stroke="${C.rna}" stroke-width="7"/>` + txt(1000, YR - 18, 'RNA', C.rna, 18, 'start', 700) +
            mono(PAS - 16, YR + 30, 'AAUAAA', C.rna, 15);
          const dx = 140 * kc, op = 1 - kc;                                  // stroomafwaarts stuk: schuift weg en verdwijnt (afgebroken)
          if (op > .01) er += `<line x1="${f1(CUT + 4 + dx)}" y1="${YR}" x2="1600" y2="${YR}" stroke="${C.rna}" stroke-width="7" opacity="${f1(op)}"/>`;
          if (kc > .01) er += `<path d="M${CUT + 8},${YR - 22} l0,44" stroke="${C.danger}" stroke-width="3" stroke-dasharray="5 4" opacity="${f1(kc * (1 - sub(p, .6, .75)))}"/>`;
          for (let i = 0; i < nA; i++) er += mono(CUT + 14 + i * 16, YR + 7, 'A', C.rna, 18);
          if (nA > 2) er += txt(CUT + 14 + 3.5 * 16, YR - 18, 'poly(A)', C.rna, 17, 'middle', 700);
          er += '</g>';
        }
        $('gn-endrna').innerHTML = er;
        // markeringen per stap
        const hl = (id, on) => $(id)?.setAttribute('opacity', on ? 1 : .35);
        const ov = step === 0 || step === 7;                    // overzichtsbeelden: alleen hoofdlabels
        // detailgroepen: alleen zichtbaar in hun eigen stap; vloeiende overgang vanaf het eindbeeld van de vorige stap
        const LV = { 'gn-gtag0': [3], 'gn-gtag1': [3], 'gn-codons': [4], 'gn-pas': [5], 'gn-promlab': [2], 'gn-tata': [2], 'gn-pic': [2, 3, 4, 5] };
        const fin = ease(sub(p, 0, .3));
        for (const [id, on] of Object.entries(LV)) {
          const lv = k => k < 0 ? 0 : on.includes(k) ? 1 : 0;
          $(id).setAttribute('opacity', f1(lerp(lv(step - 1), lv(step), fin)));
        }
        const detOp = f1(step === 0 ? 0 : step === 7 ? 1 - ease(sub(p, 0, .3)) : 1);
        svg.querySelectorAll('.gn-det').forEach(el => el.setAttribute('opacity', detOp));
        $('gn-dna').setAttribute('opacity', f1(step === 6 ? 1 - .8 * ease(sub(p, 0, .05)) : step === 7 ? .2 + .8 * ease(sub(p, 0, .3)) : 1));
        $('gn-pre').setAttribute('opacity', step === 6 ? 1 : step === 0 || step === 7 ? .9 : step === 1 || step === 2 ? 0 : .15);   // stap 3 (ingezoomd op de promoter): vaag pre-mRNA-label liep rechts uit beeld
        // in stap 3 (promoter) schuiven de knoppen 'Enhancer' en 'Promoter' onder de uitleg van de TATA-box; DNA-label enkel waar het in beeld valt
        $('gn-enhA').setAttribute('cy', step === 2 ? Y + 150 : Y - 52); $('gn-enhA').setAttribute('cx', step === 2 ? 180 : (ENH[0] + ENH[1]) / 2);
        $('gn-promA').setAttribute('cy', step === 2 ? Y + 150 : Y + 84); $('gn-promA').setAttribute('cx', step === 2 ? 420 : (PROM[0] + PROM[1]) / 2);
        $('gn-dnalab').setAttribute('opacity', step === 1 || step === 2 || step === 5 ? 0 : step === 6 ? f1(1 - ease(sub(p, 0, .1))) : 1);   // stap 7: DNA vervaagt, label valt bovenaan buiten beeld
        const m = step === 6 ? ease(sub(p, .35, .8)) : step === 0 || step === 7 ? .9 : 0;   // ingezoomde stappen: onderste rijen weg (liepen achter de ondertitel)
        $('gn-mat').setAttribute('opacity', f1(m));
        $('gn-arrow').setAttribute('opacity', step === 6 ? f1(sub(p, .2, .4)) : step === 0 || step === 7 ? .8 : 0);
      },
    };
  },
};
