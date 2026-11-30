import { C, L, T2, svgOpen, pill, txt, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { panel } from './_txn.js';
import { polymerase } from '../../bio.js';

const COLX = [290, 800, 1310];
const PC = ['#7f9cf5', '#9b7bff', '#d98cf0'];
/* α-amanitine: 50 % remming (µg/ml) in humane KB-cellen (Weinmann, Raskas & Roeder, PNAS 1974) */
const SHR = '#b8c0d0';   // gedeelde subeenheden (grijs), enkel in de enzymen gebruikt
const AMA = [{ n: 'Pol II', c: .02, col: PC[1] }, { n: 'Pol III', c: 20, col: PC[2] }, { n: 'Pol I', c: 200, col: PC[0], res: true }];
const ax = c => 470 + (Math.log10(c) + 2) * 180;

export default {
  id: 'polymerasen',
  title: { nl: 'RNA-polymerase I, II en III', en: 'RNA polymerases I, II and III' },
  scale: { nl: '≈ 15 nm (per enzym)', en: '≈ 15 nm (per enzyme)' }, time: { nl: 'overzicht (geen echte tijd)', en: 'overview (no real time)' },
  org: { nl: 'mens (eukaryoot)', en: 'human (eukaryote)' },
  legend: [[PC[0], 'Pol I (13)'], [PC[1], 'Pol II (12)'], [PC[2], 'Pol III (17)'], [SHR, { nl: 'gedeelde subeenheden', en: 'shared subunits' }], [C.rna, 'RNA'], [C.dna, 'DNA'], ['#ffc247', { nl: 'promoterelement', en: 'promoter element' }]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">Mitochondriën hebben nog een vierde, heel ander RNA-polymerase (POLRMT), in de verte verwant aan dat van bacteriofaag T7.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">Mitochondria have yet a fourth, very different RNA polymerase (POLRMT), distantly related to that of bacteriophage T7.</p>' },
  simplified: {
    nl: 'De enzymen zijn symbolen, niet op schaal. De productlijsten zijn niet volledig (Pol III maakt o.a. ook RNase P-RNA, Y-RNA\'s en vault-RNA\'s). Promoterposities zijn schematisch; de α-amanitinewaarden gelden voor gezuiverde enzymen uit humane KB-cellen en verschillen tussen organismen.',
    en: 'The enzymes are symbols, not to scale. The product lists are incomplete (Pol III also makes e.g. RNase P RNA, Y RNAs and vault RNAs). Promoter positions are schematic; the α-amanitin values apply to purified enzymes from human KB cells and differ between organisms.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: PC[0], t: { nl: 'RNA-polymerase I', en: 'RNA polymerase I' }, m: ['Pol I', '13 subeenheden', '13 subunits'], d: { nl: 'Het eerste RNA-enzym (blauw), uit 13 eiwitten. Het maakt de grote RNA’s van het ribosoom.', en: 'The first RNA enzyme (blue), made of 13 proteins. It makes the large RNAs of the ribosome.' },
      p: { nl: 'Pol I (13 subeenheden) transcribeert in de nucleolus de rDNA-herhalingen tot 47S-pre-rRNA.', en: 'Pol I (13 subunits) transcribes the rDNA repeats into 47S pre-rRNA in the nucleolus.' } },
    { c: PC[1], t: { nl: 'RNA-polymerase II', en: 'RNA polymerase II' }, m: ['Pol II', '12 subeenheden', '12 subunits'], d: { nl: 'Het tweede RNA-enzym (paars), uit 12 eiwitten. Het maakt het mRNA van alle eiwitgenen in de kern.', en: 'The second RNA enzyme (purple), made of 12 proteins. It makes the mRNA of all protein genes in the nucleus.' },
      p: { nl: 'Pol II (12 subeenheden) transcribeert eiwitcoderende genen en veel niet-coderende RNA’s.', en: 'Pol II (12 subunits) transcribes protein-coding genes and many non-coding RNAs.' } },
    { c: PC[2], t: { nl: 'RNA-polymerase III', en: 'RNA polymerase III' }, m: ['Pol III', '17 subeenheden', '17 subunits'], d: { nl: 'Het derde RNA-enzym (roze), uit 17 eiwitten. Het maakt korte RNA’s zoals tRNA.', en: 'The third RNA enzyme (pink), made of 17 proteins. It makes short RNAs such as tRNA.' },
      p: { nl: 'Pol III (17 subeenheden) transcribeert korte, sterk gestructureerde RNA’s (tRNA, 5S rRNA, U6 snRNA …).', en: 'Pol III (17 subunits) transcribes short, highly structured RNAs (tRNA, 5S rRNA, U6 snRNA …).' } },
    { c: SHR, t: { nl: 'gedeelde subeenheden', en: 'shared subunits' }, m: ['grijze vlekjes = 5 gedeelde subeenheden (Rpb5, 6, 8, 10, 12)', 'grey spots = 5 shared subunits (Rpb5, 6, 8, 10, 12)'], d: { nl: 'De grijze vlekjes: vijf eiwitten die in alle drie de enzymen precies dezelfde zijn.', en: 'The grey spots: five proteins that are exactly the same in all three enzymes.' },
      p: { nl: 'Rpb5, Rpb6, Rpb8, Rpb10 en Rpb12 zijn gemeenschappelijk aan Pol I, II en III.', en: 'Rpb5, Rpb6, Rpb8, Rpb10 and Rpb12 are shared by Pol I, II and III.' } },
    { c: PC[1], t: 'CTD', d: { nl: 'De lange staart die alleen het tweede enzym heeft. Hij helpt het RNA meteen te bewerken.', en: 'The long tail that only the second enzyme has. It helps process the RNA right away.' },
      p: { nl: 'C-terminaal domein van Rpb1 (heptadherhalingen); koppelt transcriptie aan capping, splicing en 3′-verwerking.', en: 'C-terminal domain of Rpb1 (heptad repeats); couples transcription to capping, splicing and 3′ processing.' } },
    { c: '#58677f', t: 'nucleolus', d: { nl: 'Het kernlichaampje: de plek in de kern waar het eerste enzym werkt en ribosomen in elkaar gezet worden.', en: 'The nucleolus: the spot in the nucleus where the first enzyme works and ribosomes are assembled.' },
      p: { nl: 'Nucleolus, membraanloos compartiment rond de rDNA-clusters; plaats van rRNA-synthese en ribosoombiogenese.', en: 'Nucleolus, membraneless compartment around the rDNA clusters; site of rRNA synthesis and ribosome biogenesis.' } },
    { c: '#44516a', t: { nl: 'nucleoplasma', en: 'nucleoplasm' }, d: { nl: 'De rest van de binnenkant van de kern, waar het tweede en derde enzym werken.', en: 'The rest of the inside of the nucleus, where the second and third enzymes work.' },
      p: { nl: 'Nucleoplasma: locatie van Pol II- en Pol III-transcriptie.', en: 'Nucleoplasm: location of Pol II and Pol III transcription.' } },
    { c: C.rna, t: { nl: '47S-voorloper (pre-rRNA)', en: '47S precursor (pre-rRNA)' }, m: ['18S', '5,8S', '5.8S', '28S'], d: { nl: 'Eén lange RNA-streng die in drie stukken geknipt wordt: de RNA’s 18S, 5,8S en 28S van het ribosoom.', en: 'One long RNA strand that is cut into three pieces: the ribosome RNAs 18S, 5.8S and 28S.' },
      p: { nl: '47S-pre-rRNA, verwerkt tot 18S, 5,8S en 28S rRNA (de tussenstukken ETS en ITS worden verwijderd).', en: '47S pre-rRNA, processed into 18S, 5.8S and 28S rRNA (the ETS and ITS spacers are removed).' } },
    { c: C.muted, t: { nl: 'rDNA: honderden kopieën in tandem', en: 'rDNA: hundreds of tandem copies' }, m: ['rDNA', '(5S rRNA komt van Pol III)', '(5S rRNA comes from Pol III)'], d: { nl: 'Het gen voor deze RNA’s komt honderden keren achter elkaar voor (blauwe lijn: het enzym ligt erop en het lange RNA komt eruit). Het vierde ribosoom-RNA (5S) komt van het derde enzym.', en: 'The gene for these RNAs occurs hundreds of times in a row. The fourth ribosome RNA (5S) comes from the third enzyme.' },
      p: { nl: 'rDNA-clusters met honderden tandemherhalingen; 5S rRNA wordt apart door Pol III gemaakt.', en: 'rDNA clusters with hundreds of tandem repeats; 5S rRNA is made separately by Pol III.' } },
    { c: C.rna, t: { nl: 'mRNA (eiwitgenen in de kern)', en: 'mRNA (nuclear protein genes)' }, m: ['snRNA\'s U1, U2, U4, U5', 'snRNAs U1, U2, U4, U5', 'pri-miRNA\'s', 'pri-miRNAs', 'lncRNA\'s', 'lncRNAs'], d: { nl: 'Wat het tweede enzym maakt: het mRNA van alle eiwitgenen, plus RNA’s die helpen knippen en plakken, voorlopers van kleine rem-RNA’s en lange RNA’s.', en: 'What the second enzyme makes: the mRNA of all protein genes, plus RNAs that help cut and paste, precursors of small brake RNAs and long RNAs.' },
      p: { nl: 'Pol II-transcripten: mRNA, spliceosomale snRNA’s (U1, U2, U4, U5), pri-miRNA’s en lncRNA’s.', en: 'Pol II transcripts: mRNA, spliceosomal snRNAs (U1, U2, U4, U5), pri-miRNAs and lncRNAs.' } },
    { c: C.rna, t: { nl: 'tRNA\'s', en: 'tRNAs' }, m: ['5S rRNA', 'U6 snRNA', '7SL-RNA (SRP)', '7SL RNA (SRP)', '7SK-RNA', '7SK RNA'], d: { nl: 'Wat het derde enzym maakt: korte RNA’s, zoals tRNA (brengt aminozuren aan) en het kleinste ribosoom-RNA (5S).', en: 'What the third enzyme makes: short RNAs, such as tRNA (which brings amino acids) and the smallest ribosome RNA (5S).' },
      p: { nl: 'Pol III-transcripten: tRNA’s, 5S rRNA, U6 snRNA, 7SL-RNA (van het SRP) en 7SK-RNA.', en: 'Pol III transcripts: tRNAs, 5S rRNA, U6 snRNA, 7SL RNA (of the SRP) and 7SK RNA.' } },
    { c: C.text, t: { nl: 'type 2 · tRNA', en: 'type 2 · tRNA' }, m: ['type 1 · 5S rRNA', 'type 3 · U6 snRNA', 'type 1–2: promoter in het gen', 'types 1–2: promoter inside the gene'], d: { nl: 'Drie soorten startsignalen voor het derde enzym. Bij type 1 en 2 ligt het signaal in het gen zelf, bij type 3 ervoor.', en: 'Three kinds of start signals for the third enzyme. In types 1 and 2 the signal lies inside the gene, in type 3 before it.' },
      p: { nl: 'Pol III-promotertypes: type 1 (5S rRNA) en 2 (tRNA) zijn intragenisch, type 3 (U6) ligt stroomopwaarts.', en: 'Pol III promoter types: type 1 (5S rRNA) and 2 (tRNA) are intragenic, type 3 (U6) lies upstream.' } },
    { c: '#ffc247', t: { nl: 'promoterelement', en: 'promoter element' }, m: ['A', 'IE', 'C', 'B', 'DSE', 'PSE', 'TATA'], d: { nl: 'De gele vakjes: korte herkenningsstukjes in het DNA waar de helpers van het derde enzym binden.', en: 'The yellow boxes: short recognition stretches in the DNA where the helpers of the third enzyme bind.' },
      p: { nl: 'A-box, IE en C-box (type 1), A- en B-box (type 2), DSE, PSE en TATA (type 3).', en: 'A box, IE and C box (type 1), A and B box (type 2), DSE, PSE and TATA (type 3).' } },
    { c: C.danger, t: { nl: 'rood = TTTT-terminator', en: 'red = TTTT terminator' }, d: { nl: 'Een reeks T’s is het stopsein voor het derde enzym.', en: 'A run of T’s is the stop sign for the third enzyme.' },
      p: { nl: 'Pol III termineert op een oligo(dT)-reeks in de coderende streng.', en: 'Pol III terminates at an oligo(dT) tract in the coding strand.' } },
    { c: '#6f5bd6', t: 'TFIIIC', m: ['TFIIIA'], d: { nl: 'Helpers die de herkenningsstukjes in het gen lezen.', en: 'Helpers that read the recognition stretches in the gene.' },
      p: { nl: 'TFIIIA bindt het interne controlegebied van 5S-rRNA-genen; TFIIIC bindt de A- en B-box.', en: 'TFIIIA binds the internal control region of 5S rRNA genes; TFIIIC binds the A and B boxes.' } },
    { c: '#b066c8', t: 'TFIIIB', d: { nl: 'De helper die het derde enzym naar de startplek brengt; hij is bij alle drie de soorten nodig.', en: 'The helper that brings the third enzyme to the start site; it is needed for all three kinds.' },
      p: { nl: 'TFIIIB (met TBP) wordt stroomopwaarts van de TSS geplaatst en rekruteert Pol III.', en: 'TFIIIB (with TBP) is positioned upstream of the TSS and recruits Pol III.' } },
    { c: '#6f5bd6', t: 'Oct-1', m: ['SNAPc'], d: { nl: 'Helpers die het startsignaal vóór het gen (type 3) lezen.', en: 'Helpers that read the start signal before the gene (type 3).' },
      p: { nl: 'Oct-1 bindt de DSE, SNAPc de PSE van type 3-promoters.', en: 'Oct-1 binds the DSE, SNAPc the PSE of type 3 promoters.' } },
    { c: C.text, t: { nl: 'α-amanitine: 50 % remming (µg/ml, log-schaal)', en: 'α-amanitin: 50 % inhibition (µg/ml, log scale)' }, m: ['humane KB-cellen · Weinmann et al., PNAS 1974', 'human KB cells · Weinmann et al., PNAS 1974', '0,02 µg/ml', '0.02 µg/ml', '20 µg/ml', 'niet geremd bij ≤ 200 → resistent', 'not inhibited even at 200 → resistant'], d: { nl: 'Een gif uit de groene knolamaniet. Hoe korter de balk, hoe minder gif nodig is om het enzym half stil te leggen.', en: 'A toxin from the death cap mushroom. The shorter the bar, the less toxin is needed to half-stop the enzyme.' },
      p: { nl: 'α-Amanitine: IC50 ≈ 0,02 µg/ml voor Pol II, ≈ 20 µg/ml voor Pol III; Pol I is resistent (humane KB-cellen).', en: 'α-Amanitin: IC50 ≈ 0.02 µg/ml for Pol II, ≈ 20 µg/ml for Pol III; Pol I is resistant (human KB cells).' } },
  ],
  steps: [
    { dur: 8000, cam: cam(800, 390, 1400), title: { nl: 'Drie RNA-enzymen in de kern', en: 'Three RNA enzymes in the nucleus' },
      text: { nl: 'Onze cellen hebben drie verwante enzymen die RNA maken (RNA-polymerasen), elk met een eigen taak.', en: 'Our cells have three related enzymes that make RNA (RNA polymerases), each with its own task.' } },
    { dur: 8000, cam: cam(290, 410, 1060), title: { nl: 'Pol I: RNA voor ribosomen', en: 'Pol I: RNA for ribosomes' },
      text: { nl: 'Pol I maakt de grote RNA’s van het ribosoom als één lange streng. Die wordt in drie stukken geknipt.', en: 'Pol I makes the large RNAs of the ribosome as one long strand. It is cut into three pieces.' } },
    { dur: 7000, cam: cam(800, 410, 1060), title: { nl: 'Pol II: mRNA en meer', en: 'Pol II: mRNA and more' },
      text: { nl: 'Pol II maakt het mRNA van alle eiwitgenen in de kern en veel ander RNA. Alleen Pol II heeft een lange staart.', en: 'Pol II makes the mRNA of all protein genes in the nucleus and many other RNAs. Only Pol II has a long tail.' } },
    { dur: 8000, cam: cam(1310, 410, 1060), title: { nl: 'Pol III: korte RNA’s', en: 'Pol III: short RNAs' },
      text: { nl: 'Pol III maakt korte RNA’s, zoals tRNA (brengt aminozuren aan). Ook het adenovirus uit ons verhaal gebruikt Pol III.', en: 'Pol III makes short RNAs, such as tRNA (which brings amino acids). The adenovirus from our story uses Pol III too.' } },
    { dur: 10000, cam: cam(800, 610, 1500), title: { nl: 'Pol III: startsignaal in het gen', en: 'Pol III: start signal in the gene' },
      text: { nl: 'Bij Pol III ligt het startsignaal (promoter) vaak in het gen zelf, soms ervoor. Een reeks T’s is het stopsein.', en: 'For Pol III the start signal (promoter) often lies inside the gene itself, sometimes before it. A run of Ts is the stop sign.' } },
    { dur: 9000, cam: cam(800, 580, 1400), title: { nl: 'Een gif onderscheidt de drie', en: 'A toxin tells the three apart' },
      text: { nl: 'Het paddenstoelengif α-amanitine remt Pol II al bij weinig gif, Pol III pas bij ~1000× meer en Pol I niet.', en: 'The mushroom toxin α-amanitin blocks Pol II at a tiny dose, Pol III only at ~1000× more, and Pol I not at all.' } },
  ],
  svg() {
    const names = [T2('RNA-polymerase I', 'RNA polymerase I'), T2('RNA-polymerase II', 'RNA polymerase II'), T2('RNA-polymerase III', 'RNA polymerase III')];
    const nsub = [13, 12, 17];
    const loc = [T2('nucleolus', 'nucleolus'), T2('nucleoplasma', 'nucleoplasm'), T2('nucleoplasma', 'nucleoplasm')];
    const nodes = ['ribogenese', 'rnapol', 'trna'];
    const labels = [T2('Ribosoombiogenese', 'Ribosome biogenesis'), T2('Pol II in 3D', 'Pol II in 3D'), 'tRNA'];
    let s = '';
    COLX.forEach((x, i) => {
      s += `<g id="pc-col${i}">` + txt(x, 150, names[i], PC[i], 26, 'middle', 800);
      s += `<g data-node="${nodes[i]}" data-color="${PC[i]}" data-label="${labels[i]}">` + polymerase(x, 318, 125, 40, { col: PC[i], gul: 9, hoog: 2.9, vul: .3, seed: 100 + i * 7, ctd: i === 1 ? 90 : 0, ctdStap: 13 }) +   // zelfde vorm voor Pol I, II, III (bio.js); de geul voor het DNA onderaan
        txt(x, 270, `Pol ${['I', 'II', 'III'][i]}`, '#fff', 26, 'middle', 800) + txt(x, 304, `${nsub[i]} ${L({ nl: 'subeenheden', en: 'subunits' })}`, '#fff', 19) +
        `<circle id="pc-a${i}" data-anchor="${nodes[i]}" cx="${x}" cy="206" r="1" fill="none"/></g>`;
      // 5 gedeelde subeenheden (Rpb5, 6, 8, 10, 12): grijze vlekjes IN elk enzym (zelfde grijs als de legende)
      for (let k = 0; k < 5; k++) s += `<ellipse cx="${x - 44 + k * 22}" cy="${336 - (k % 2) * 4}" rx="10" ry="8" fill="${SHR}" stroke="#0a1224" stroke-width="1.5"/>`;
      if (i === 1) s += txt(x - 80, 440, 'CTD', PC[1], 20, 'end');   // enkel Pol II heeft de CTD (ctd-optie van bio.polymerase: onderaan achteraan)
      s += `<g id="pc-loc${i}" data-node="${i === 0 ? 'nucleolus' : 'kern'}" data-nolabel data-color="${C.muted}">` + pill(x, 397, 196, 32, loc[i], i === 0 ? '#58677f' : '#44516a', 1, 19) + '</g>';
      s += '</g>';
    });
    s += `<g id="pc-shared">` + txt(800, 385, '', C.muted, 14) + '</g>';
    return svgOpen() + s + `<g data-node="ribogenese" data-nolabel data-color="${C.rna}"><g id="pc-prod0"></g></g><g id="pc-prod"></g><g id="pc-p3"></g><g id="pc-ama"></g><g id="pc-shr"></g>
      <g data-node="adeno" data-color="${C.tdna}" data-label="${T2('Adenovirus: VA-RNA\'s', 'Adenovirus: VA RNAs')}"><g id="pc-va"></g><circle id="pc-vaA" data-anchor="adeno" r="1" fill="none"/></g>
      <g data-node="promoter" data-color="${C.prot}" data-label="${T2('Pol II-promoter', 'Pol II promoter')}"><g id="pc-p2"></g><circle id="pc-p2A" data-anchor="promoter" r="1" fill="none"/></g>
      </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    const setA = (id, x, y, on = 1) => { const e = $(id); e.setAttribute('cx', f1(x)); e.setAttribute('cy', f1(y)); e.setAttribute('opacity', on ? 1 : 0); };
    const item = (x, y, text, col = C.rna) => `<rect x="${x - 150}" y="${y - 7}" width="26" height="8" rx="4" fill="${col}"/>` + txt(x - 112, y + 2, text, C.text, 17, 'start');
    const PROD = [
      [],
      [T2('mRNA (eiwitgenen in de kern)', 'mRNA (nuclear protein genes)'), T2('snRNA\'s U1, U2, U4, U5', 'snRNAs U1, U2, U4, U5'), T2('pri-miRNA\'s', 'pri-miRNAs'), T2('lncRNA\'s', 'lncRNAs')],
      [T2('tRNA\'s', 'tRNAs'), '5S rRNA', 'U6 snRNA', T2('7SL-RNA (SRP)', '7SL RNA (SRP)'), T2('7SK-RNA', '7SK RNA')],
    ];
    return {
      update(t, s) {
        const { step, p } = s;
        // kolommen dimmen als een andere in focus is
        COLX.forEach((x, i) => {
          const focus = step >= 1 && step <= 3 ? (step - 1 === i ? 1 : .2) : step >= 4 ? .2 : 1;
          $('pc-col' + i).setAttribute('opacity', f1(focus)); $('pc-a' + i).setAttribute('opacity', step === 0 || step - 1 === i ? 1 : 0);
          $('pc-loc' + i).setAttribute('display', step >= 4 ? 'none' : 'inline');   // pillen niet half onder de panelen van stap 5–6
        });
        // gedeelde subeenheden (stap 0)
        $('pc-shr').innerHTML = step === 0 ? `<g opacity="${f1(sub(p, .45, .65))}">` + panel(430, 480, 740, 70) +
          txt(800, 523, T2('grijze vlekjes = 5 gedeelde subeenheden (Rpb5, 6, 8, 10, 12)', 'grey spots = 5 shared subunits (Rpb5, 6, 8, 10, 12)'), C.text, 21) + '</g>' : '';

        // producten
        let pr = '', pr0 = '';
        const showProd = step >= 1 && step <= 3 ? step - 1 : -1;
        if (showProd === 0) {
          const x = COLX[0], y = 470;
          const cut = ease(sub(p, .35, .75)), syn = ease(sub(p, .05, .3));
          /* Pol I ligt op een stukje rDNA (door zijn geul); het 47S-RNA komt uit Pol I en hangt eraan tot het geknipt wordt */
          pr0 += `<line x1="${x - 230}" y1="326" x2="${x + 230}" y2="326" stroke="${C.dna}" stroke-width="7" stroke-linecap="round"/>` + txt(x - 242, 332, 'rDNA', C.dna, 17, 'end', 700);
          const lk = syn * (1 - ease(sub(p, .35, .55)));
          if (lk > .01) pr0 += `<path d="M${x + 112},340 C${x + 190},352 ${x + 196},${y - 4} ${x + 152},${y + 6}" stroke="${C.rna}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${f1(lk)}"/>`;
          pr0 += txt(x, y - 16, T2('47S-voorloper (pre-rRNA)', '47S precursor (pre-rRNA)'), C.rna, 17);
          // segmenten: 5'ETS · 18S · ITS1 · 5.8S · ITS2 · 28S · 3'ETS (schematisch)
          const seg = [[60, 0, ''], [50, 1, '18S'], [22, 0, ''], [12, 1, '5,8S'], [24, 0, ''], [120, 1, '28S'], [12, 0, '']];
          let cx = x - 150;
          seg.forEach(([w, keep, lab], k) => {
            const gap = cut * 14 * k;
            const yy = y + (keep ? cut * 50 : cut * 20);
            pr0 += `<rect x="${f1(cx + gap)}" y="${f1(yy)}" width="${w}" height="12" rx="5" fill="${C.rna}" opacity="${f1((keep ? 1 : 1 - cut * .8) * syn)}"/>`;
            if (keep && cut > .5) pr0 += txt(cx + gap + w / 2, yy + 38, L({ nl: lab, en: lab.replace(',', '.') }), C.rna, 16);
            cx += w;
          });
          pr0 += txt(x, y + 118, T2('rDNA: honderden kopieën in tandem', 'rDNA: hundreds of tandem copies'), C.muted, 16) + txt(x, y + 142, T2('(5S rRNA komt van Pol III)', '(5S rRNA comes from Pol III)'), C.muted, 15);
        }
        if (showProd >= 1) {
          PROD[showProd].forEach((it, k) => { pr += `<g opacity="${f1(sub(p, .1 + k * .1, .25 + k * .1))}">` + item(COLX[showProd], 468 + k * 30, it) + '</g>'; });
        }
        $('pc-prod').innerHTML = pr; $('pc-prod0').innerHTML = pr0;
        // VA-RNA (stap 3) en Pol II-promoterknop (stap 2)
        const va = step === 3 ? sub(p, .6, .75) : 0;
        $('pc-va').innerHTML = va > .01 ? `<g opacity="${f1(va)}">` + item(COLX[2], 468 + 5 * 30, T2('adenovirus-VA-RNA\'s', 'adenovirus VA RNAs'), C.tdna) + '</g>' : '';
        setA('pc-vaA', COLX[2] + 150, 468 + 5 * 30 - 14, va > .5);
        const p2 = step === 2 ? sub(p, .6, .75) : 0;
        $('pc-p2').innerHTML = p2 > .01 ? `<g opacity="${f1(p2)}">` + txt(COLX[1], 610, T2('kernpromoter: TATA, Inr, DPE… + TFIID', 'core promoter: TATA, Inr, DPE… + TFIID'), C.muted, 16) + '</g>' : '';
        setA('pc-p2A', COLX[1] + 230, 634, p2 > .5);   // knop rechts naast de kernpromoter-regel, niet erover (lager verbergt de engine hem)

        // Pol III-promoters (stap 4)
        let p3 = '';
        if (step === 4) {
          p3 += `<g>` + panel(40, 400, 1520, 430);
          const rows = [
            /* factoren [naam, x, volgorde, breedte, dy]: met de onderkant op hun box (dy -28) of op het DNA (TFIIIB, dy -20), TFIIIB tegen Pol III;
               type 1: TFIIIA ligt over A–IE–C en TFIIIC bovenop TFIIIA; type 2: TFIIIC overspant A én B */
            { y: 520, lab: T2('type 1 · 5S rRNA', 'type 1 · 5S rRNA'), el: [['A', 760, 800], ['IE', 830, 856], ['C', 890, 930]], f: [['TFIIIA', 846, 0, 176, -28], ['TFIIIC', 856, 1, 116, -60], ['TFIIIB', 596, 2, 104, -20]] },
            { y: 640, lab: T2('type 2 · tRNA', 'type 2 · tRNA'), el: [['A', 760, 800], ['B', 1000, 1040]], f: [['TFIIIC', 900, 0, 286, -28], ['TFIIIB', 596, 1, 104, -20]] },
            { y: 760, lab: T2('type 3 · U6 snRNA', 'type 3 · U6 snRNA'), el: [['DSE', 330, 400], ['PSE', 470, 530], ['TATA', 590, 640]], f: [['Oct-1', 365, 0, 84, -28], ['SNAPc', 500, 0, 96, -28], ['TFIIIB', 596, 1, 104, -20]], up: true },
          ];
          rows.forEach((r, ri) => {
            const y = r.y;
            p3 += txt(64, y + 8, r.lab, C.text, 22, 'start', 700);
            p3 += `<line x1="300" y1="${y}" x2="1500" y2="${y}" stroke="${C.dna}" stroke-width="7"/>`;
            p3 += `<rect x="700" y="${y - 12}" width="${r.up ? 300 : 460}" height="24" rx="6" fill="${C.rna}" fill-opacity=".18" stroke="${C.rna}" stroke-width="1.5"/>` +
              `<path d="M700,${y - 14} v-18 h20" stroke="${C.text}" stroke-width="2" fill="none" marker-end="url(#arrow)"/>`;
            const te = (r.up ? 1000 : 1160);
            p3 += `<rect x="${te - 4}" y="${y - 12}" width="36" height="24" rx="4" fill="${C.danger}" fill-opacity=".55" stroke="${C.danger}"/>`;
            r.el.forEach(([n, a, b]) => { p3 += `<rect x="${a}" y="${y - 12}" width="${b - a}" height="24" rx="4" fill="#ffc247" fill-opacity=".35" stroke="#ffc247"/>` + txt((a + b) / 2, y + 42, n, '#ffc247', n.length > 3 ? 20 : 18, 'middle', 700); });
            // factoren verschijnen na elkaar, dan Pol III
            const t0 = .15 + ri * .22;
            r.f.forEach(([n, x, k, w, dy]) => { p3 += pill(x, y + dy, w, 32, n, n === 'TFIIIB' ? '#b066c8' : '#6f5bd6', sub(p, t0 + k * .05, t0 + k * .05 + .05), 20); });
            p3 += `<g opacity="${f1(sub(p, t0 + .15, t0 + .2))}">` + polymerase(700, y, 52, 22, { col: PC[2], gul: 13, hoog: 3.3, vul: .3, seed: 120 + ri, label: ri === 0 ? 'Pol III' : '', fs: 20, labelY: -38 }) + '</g>';
          });
          p3 += txt(1250, 446, T2('type 1–2: promoter in het gen', 'types 1–2: promoter inside the gene'), C.muted, 20) + txt(1250, 806, T2('rood = TTTT-terminator', 'red = TTTT terminator'), C.danger, 20);
          p3 += '</g>';
        }
        $('pc-p3').innerHTML = p3;

        // α-amanitine (stap 5)
        let am = '';
        if (step === 5) {
          am += `<g>` + panel(140, 400, 1320, 390);                  // grafiekkader meteen zichtbaar; de balken groeien
          am += txt(800, 444, T2('α-amanitine: 50 % remming (µg/ml, log-schaal)', 'α-amanitin: 50 % inhibition (µg/ml, log scale)'), C.text, 22);
          for (const c of [.01, .1, 1, 10, 100, 1000]) am += `<line x1="${f1(ax(c))}" y1="470" x2="${f1(ax(c))}" y2="690" stroke="#2a3a5f" stroke-width="1.5"/>` + txt(ax(c), 715, c >= 1 ? String(c) : String(c).replace('.', L({ nl: ',', en: '.' })), C.muted, 19, 'middle', 600, 'JetBrains Mono');
          AMA.forEach((a, i) => {
            const y = 505 + i * 62, g = ease(sub(p, .15 + i * .2, .35 + i * .2));
            const xe = lerp(ax(.01), a.res ? ax(1000) : ax(a.c), g);
            am += txt(ax(.01) - 20, y + 8, a.n, a.col, 22, 'end', 800);
            am += `<rect x="${f1(ax(.01))}" y="${y - 14}" width="${f1(ax(1000) - ax(.01))}" height="28" rx="6" fill="${a.col}" fill-opacity=".06" stroke="${a.col}" stroke-opacity=".75" stroke-width="2"/>`;
            am += `<rect x="${f1(ax(.01))}" y="${y - 14}" width="${f1(Math.max(0, xe - ax(.01)))}" height="28" rx="6" fill="${a.col}" fill-opacity="${a.res ? .25 : .7}" ${a.res ? `stroke="${a.col}" stroke-dasharray="5 4"` : ''}/>`;
            if (g > .9) am += a.res ? txt(ax(1000) - 10, y + 6, T2('niet geremd bij ≤ 200 → resistent', 'not inhibited even at 200 → resistant'), '#fff', 20, 'end')
              : txt(xe + 12, y + 6, `${String(a.c).replace('.', L({ nl: ',', en: '.' }))} µg/ml`, '#fff', 20, 'start', 700);
          });
          am += txt(800, 772, T2('humane KB-cellen · Weinmann et al., PNAS 1974', 'human KB cells · Weinmann et al., PNAS 1974'), C.muted, 19) + '</g>';
        }
        $('pc-ama').innerHTML = am;
      },
    };
  },
};
