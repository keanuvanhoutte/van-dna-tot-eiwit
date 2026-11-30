import { C, BASE, COMP, RNA_COMP, L, T2, svgOpen, pill, txt, mono, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { ePill } from '../repl/_draw.js';
import { polII, polCTD } from '../../bio.js';
const CTDO = { ctd: 78, ctdStap: 13 }, CTDB = polCTD(0, -9, 172, 152, CTDO.ctd, CTDO);   // CTD onderaan achteraan (bio.polymerase); kraaltjes voor S5P/S2P

/* coderende streng 5'→3' (links → rechts); promoter met TATA-box aan het begin */
const GENE = 'GCTATAAAAGGCCTGACGATGGCTTTCAAGGATTGGCACGGACTGACCGAAAGCTAAGGTCACGTTAGCCATGGACTTCGAAGCTGCATGCCTAGTCAGGATCCATGA';
const CY = 470, A = 26, BP = 22, K = 2 * Math.PI / (BP * 10.5), X0 = 40, START = 320, PW = 120;

/* positie van Pol II aan het begin van elke stap (stap i loopt van POL[i] naar POL[i+1]) */
const POL = [START, START, START, START, 400, 700, 760, 860, 1050, 1250];

export default {
  id: 'transcriptie',
  title: { nl: 'Transcriptie', en: 'Transcription' },
  scale: '≈ 25 nm', time: { nl: '≈ 30–40 nt/s ≈ 2 kb/min (hier sterk vertraagd)', en: '≈ 30–40 nt/s ≈ 2 kb/min (strongly slowed down here)' },
  org: { nl: 'mens (RNA-polymerase II)', en: 'human (RNA polymerase II)' },
  legend: [[C.dna, { nl: 'coderende streng', en: 'coding strand' }], [C.dna2, { nl: 'matrijsstreng', en: 'template strand' }], [C.rna, 'pre-mRNA'], [C.prot, { nl: 'Pol II & factoren', en: 'Pol II & factors' }], [BASE.A, 'A'], [BASE.T, 'T / U'], [BASE.G, 'G'], [BASE.C, 'C']],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">Kijk naar de kleuren: de RNA-basen in de RNA–DNA-hybride zijn complementair aan de matrijsstreng en dus gelijk aan de coderende streng (U in plaats van T).</p>',
    en: '<p style="font-size:13px;color:#93a0bb">Look at the colours: the RNA bases in the RNA–DNA hybrid are complementary to the template strand and therefore identical to the coding strand (U instead of T).</p>' },
  simplified: {
    nl: 'De dubbelhelix is als platte golf getekend (~10,5 bp per winding klopt). Bel (~13 bp) en RNA–DNA-hybride (~8 bp) zijn op schaal; de vormen van Pol II en de factoren zijn schematisch (echte structuren: PDB 5FLM, 1I6H). Mediator, activatoren en nucleosomen zijn weggelaten. Pol II is hier tientallen keren trager dan in de cel. Het cappingenzym is apart getekend bij het RNA-uiteinde; in werkelijkheid zit het vast aan de staart (CTD, met S5P) van Pol II, vlak bij de plek waar het RNA naar buiten komt.',
    en: 'The double helix is drawn as a flat wave (~10.5 bp per turn is correct). The bubble (~13 bp) and RNA–DNA hybrid (~8 bp) are to scale; Pol II and the factors are schematic (real structures: PDB 5FLM, 1I6H). Mediator, activators and nucleosomes are omitted. Pol II moves tens of times slower here than in the cell. The capping enzyme is drawn separately at the RNA end; in reality it is bound to the tail (CTD, with S5P) of Pol II, close to where the RNA comes out.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: C.dna, t: { nl: 'coderende streng (niet-matrijs) 5′→3′', en: 'coding (non-template) strand 5′→3′' }, m: ['5′', '3′'], d: { nl: 'De bovenste DNA-streng (blauw). Ze wordt niet gelezen, maar heeft dezelfde volgorde als het RNA (met T in plaats van U).', en: 'The upper DNA strand (blue). It is not read, but has the same sequence as the RNA (with T instead of U).' },
      p: { nl: 'Coderende streng, 5′→3′ in de transcriptierichting; sequentie identiek aan het transcript (T i.p.v. U).', en: 'Coding strand, 5′→3′ in the direction of transcription; sequence identical to the transcript (T instead of U).' } },
    { c: C.dna2, t: { nl: 'matrijsstreng (template) 3′→5′ — wordt gelezen', en: 'template strand 3′→5′ — is read' }, d: { nl: 'De onderste DNA-streng (lichtblauw): het RNA-enzym leest deze streng en bouwt er RNA tegenover.', en: 'The lower DNA strand (light blue): the RNA enzyme reads this strand and builds RNA against it.' },
      p: { nl: 'Matrijsstreng, 3′→5′ afgelezen; het RNA is er complementair en antiparallel aan.', en: 'Template strand, read 3′→5′; the RNA is complementary and antiparallel to it.' } },
    { c: '#c9b8ff', t: 'TATAAAA', d: { nl: 'Een herkenningsstukje vlak vóór het gen (de TATA-box). Hier begint de opbouw van de startmachine.', en: 'A recognition stretch just before the gene (the TATA box). This is where the start machine begins to be built.' },
      p: { nl: 'TATA-box van de kernpromoter (≈ −30), bindingsplaats van TBP.', en: 'TATA box of the core promoter (≈ −30), binding site of TBP.' } },
    { c: '#8e6cf0', t: 'TFIID/TBP', d: { nl: 'Het hulpeiwit dat het TATA-stukje herkent en als eerste bindt.', en: 'The helper protein that recognises the TATA stretch and binds first.' },
      p: { nl: 'TFIID; zijn subeenheid TBP bindt de TATA-box en buigt het DNA.', en: 'TFIID; its TBP subunit binds the TATA box and bends the DNA.' } },
    { c: '#6f5bd6', t: 'TFIIA', m: ['TFIIB'], d: { nl: 'Twee helpers die het eerste hulpeiwit vasthouden en het RNA-enzym de juiste plek wijzen.', en: 'Two helpers that hold the first helper protein in place and show the RNA enzyme the right spot.' },
      p: { nl: 'TFIIA stabiliseert TBP–DNA; TFIIB bindt TBP en de BRE en rekruteert Pol II–TFIIF.', en: 'TFIIA stabilises TBP–DNA; TFIIB binds TBP and the BRE and recruits Pol II–TFIIF.' } },
    { c: '#5a4bb8', t: 'TFIIF', m: ['TFIIE'], d: { nl: 'Helpers die met het RNA-enzym meekomen en de laatste helper oproepen.', en: 'Helpers that arrive with the RNA enzyme and call in the last helper.' },
      p: { nl: 'TFIIF begeleidt Pol II naar de promoter; TFIIE rekruteert TFIIH.', en: 'TFIIF escorts Pol II to the promoter; TFIIE recruits TFIIH.' } },
    { c: '#8e6cf0', t: 'TFIIH', d: { nl: 'De laatste helper: hij draait het DNA open en zet merkjes op de staart van het RNA-enzym.', en: 'The last helper: it unwinds the DNA and puts marks on the RNA enzyme’s tail.' },
      p: { nl: 'TFIIH: XPB opent het promoter-DNA, CDK7 fosforyleert Ser5 van de CTD.', en: 'TFIIH: XPB opens the promoter DNA, CDK7 phosphorylates Ser5 of the CTD.' } },
    { c: C.prot, t: { nl: 'RNA-polymerase II', en: 'RNA polymerase II' }, d: { nl: 'Het paarse enzym dat het RNA maakt. Het DNA loopt door zijn geul; daar gaan de strengen even open (de bel) en groeit het RNA.', en: 'The purple enzyme that makes the RNA. The DNA runs through its cleft; there the strands open briefly (the bubble) and the RNA grows.' },
      p: { nl: 'Pol II in elongatie: transcriptiebel van ≈ 13 bp met een RNA–DNA-hybride van ≈ 8 bp; het witte punt is het actieve centrum.', en: 'Pol II in elongation: transcription bubble of ≈ 13 bp with an RNA–DNA hybrid of ≈ 8 bp; the white dot is the active site.' } },
    { c: C.muted, t: 'CTD (YSPTSPS)×52', d: { nl: 'De lange staart van het RNA-enzym: 52 keer hetzelfde stukje van 7 bouwstenen.', en: 'The long tail of the RNA enzyme: the same piece of 7 building blocks, 52 times over.' },
      p: { nl: 'C-terminaal domein van Rpb1 met 52 heptadherhalingen (YSPTSPS) bij de mens.', en: 'C-terminal domain of Rpb1 with 52 heptad repeats (YSPTSPS) in humans.' } },
    { c: '#ffc247', t: 'S5P', d: { nl: 'Gele merkjes (fosfaat) op de staart bij de start. Ze roepen o.a. het kapje-enzym op.', en: 'Yellow marks (phosphate) on the tail at the start. They call in the capping enzyme, among others.' },
      p: { nl: 'Fosfo-Ser5 van de CTD, gezet door CDK7 (TFIIH); rekruteert het cappingenzym.', en: 'Phospho-Ser5 of the CTD, set by CDK7 (TFIIH); recruits the capping enzyme.' } },
    { c: '#5ad17a', t: 'S2P', d: { nl: 'Groene merkjes die erbij komen terwijl het enzym verder het gen in rijdt.', en: 'Green marks added as the enzyme moves further into the gene.' },
      p: { nl: 'Fosfo-Ser2 van de CTD, gezet door CDK9 (P-TEFb); stijgt tijdens de elongatie en rekruteert o.a. 3′-verwerkingsfactoren.', en: 'Phospho-Ser2 of the CTD, set by CDK9 (P-TEFb); rises during elongation and recruits 3′ processing factors, among others.' } },
    { c: C.rna, t: 'pre-mRNA', m: ['U'], d: { nl: 'De oranje draad: de RNA-kopie die groeit. Tegenover A op de matrijs komt U, tegenover G komt C.', en: 'The orange strand: the growing RNA copy. Opposite A on the template goes U, opposite G goes C.' },
      p: { nl: 'Ontluikend pre-mRNA, 5′→3′ gesynthetiseerd, complementair aan de matrijsstreng.', en: 'Nascent pre-mRNA, synthesised 5′→3′, complementary to the template strand.' } },
    { c: C.prot2, t: { nl: 'cappingenzym', en: 'capping enzyme' }, d: { nl: 'Een enzym dat het begin van het RNA een beschermend kapje geeft.', en: 'An enzyme that gives the start of the RNA a protective cap.' },
      p: { nl: 'Capping-enzym (RNGTT), gebonden aan de Ser5-gefosforyleerde CTD; zet de cap bij ≈ 20–30 nt.', en: 'Capping enzyme (RNGTT), bound to the Ser5-phosphorylated CTD; adds the cap at ≈ 20–30 nt.' } },
    { c: C.cap, t: 'm⁷G', d: { nl: 'Het kapje op het begin van het RNA: het beschermt het RNA en helpt later bij het vertalen.', en: 'The cap at the start of the RNA: it protects the RNA and later helps with translation.' },
      p: { nl: '7-methylguanosine-cap, via een 5′–5′-trifosfaatbrug gekoppeld.', en: '7-methylguanosine cap, attached via a 5′–5′ triphosphate bridge.' } },
    { c: C.muted, t: { nl: 'strakker opgedraaid (+)', en: 'wound tighter (+)' }, m: ['losser (−)', 'looser (−)'], d: { nl: 'Vóór het enzym draait het DNA strakker op, erachter losser, zoals bij een telefoonsnoer.', en: 'Ahead of the enzyme the DNA winds tighter, behind it looser, like a phone cord.' },
      p: { nl: 'Twin-domainmodel: positieve supercoils stroomafwaarts, negatieve stroomopwaarts van Pol II.', en: 'Twin-domain model: positive supercoils downstream, negative supercoils upstream of Pol II.' } },
    { c: '#e0a040', t: 'topo', m: ['knip-enzym', 'cutting enzyme', '(topo-isomerase)', '✂ knipt even', '✂ cuts briefly', '→ DNA weer losser', '→ DNA looser again'], d: { nl: 'Een knip-enzym dat het DNA even doorknipt, het laat draaien en weer dichtplakt. Zo verdwijnt de spanning.', en: 'A cutting enzyme that briefly cuts the DNA, lets it rotate and seals it again. This removes the tension.' },
      p: { nl: 'Topo-isomerase (I of II) relaxeert de supercoils via een tijdelijke strengbreuk.', en: 'Topoisomerase (I or II) relaxes the supercoils via a transient strand break.' } },
  ],
  steps: [
    { dur: 7000, cam: cam(300, 470, 760), title: { nl: 'Het startpunt van het gen', en: 'The start of the gene' },
      text: { nl: 'Vóór het gen ligt de startplek (promoter). Een hulpeiwit herkent daar het stukje DNA ‘TATAAAA’.', en: 'In front of the gene lies the start site (promoter). A helper protein recognises the DNA stretch ‘TATAAAA’ there.' } },
    { dur: 8000, cam: cam(330, 460, 820), title: { nl: 'De kopieermachine gaat klaarstaan', en: 'The copying machine gets ready' },
      text: { nl: 'Hulpeiwitten zetten het enzym dat RNA maakt (RNA-polymerase) op het begin van het gen.', en: 'Helper proteins place the enzyme that makes RNA (RNA polymerase) at the start of the gene.' } },
    { dur: 7000, cam: cam(390, 478, 700), title: { nl: 'Het DNA gaat even open', en: 'The DNA opens briefly' },
      text: { nl: 'De twee DNA-strengen gaan op die plek uit elkaar. Nu kan het enzym één streng aflezen en beginnen.', en: 'The two DNA strands come apart at that spot. Now the enzyme can read one strand and get started.' } },
    { dur: 6000, cam: cam(470, 460, 860), title: { nl: 'Het enzym vertrekt', en: 'The enzyme sets off' },
      text: { nl: 'Het enzym rijdt het gen in en laat de meeste hulpeiwitten achter bij de startplek.', en: 'The enzyme moves into the gene and leaves most helper proteins behind at the start site.' } },
    { dur: 10000, cam: cam(590, 440, 1000), title: { nl: 'Het RNA groeit', en: 'The RNA grows' },
      text: { nl: 'Het enzym leest één streng (de matrijs) en bouwt er een RNA tegenover. Achter het enzym sluit het DNA weer.', en: 'The enzyme reads one strand (the template) and builds an RNA against it. Behind the enzyme the DNA closes again.' } },
    { dur: 8000, cam: cam(800, 440, 520), title: { nl: 'Elke RNA-base past bij het DNA', en: 'Each RNA base matches the DNA' },
      text: { nl: 'Elke nieuwe base past bij de matrijs: A met U, G met C. Alleen de laatste ~8 basen blijven aan het DNA vast.', en: 'Each new base matches the template: A with U, G with C. Only the last ~8 bases stay attached to the DNA.' } },
    { dur: 8000, cam: cam(633, 410, 1066), title: { nl: 'Het RNA krijgt een kapje', en: 'The RNA gets a cap' },
      text: { nl: 'Als het RNA ~20–30 basen lang is, krijgt het begin van het RNA een beschermend kapje (cap).', en: 'When the RNA is ~20–30 bases long, the start of the RNA gets a protective cap.' } },
    { dur: 8000, cam: cam(925, 470, 1340), title: { nl: 'Spanning in het DNA', en: 'Tension in the DNA' },
      text: { nl: 'Het DNA draait strakker op voor het enzym, zoals een telefoonsnoer. Speciale enzymen knippen het even door en zetten het weer losser.', en: 'The DNA twists up tighter ahead of the enzyme, like a phone cord. Special enzymes briefly cut it and loosen it again.' } },
    { dur: 8000, cam: cam(930, 440, 1300), title: { nl: 'Tot het einde van het gen', en: 'To the end of the gene' },
      text: { nl: 'Het enzym leest door tot voorbij het einde van het gen. Intussen wordt het RNA al bijgewerkt → volgend hoofdstuk.', en: 'The enzyme keeps reading past the end of the gene. Meanwhile the RNA is already being processed → next chapter.' } },
  ],
  svg() {
    return svgOpen() + `
    <g id="tx-super"></g>
    <!-- RNA vóór het DNA getekend: waar het RNA Pol II verlaat, loopt het achter de weer gesloten helix langs (niet erdoorheen) -->
    <g data-node="rnaprocessing" data-color="${C.rna}" data-label="${T2('pre-mRNA → processing', 'pre-mRNA → processing')}">
      <path id="tx-rna-hit" stroke="transparent" stroke-width="26" fill="none"/>
      <g id="tx-rna-bases"></g>
      <path id="tx-rna" stroke="${C.rna}" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>
    <g data-node="dnahelix" data-label="${T2('DNA-dubbelhelix', 'DNA double helix')}" data-color="${C.dna}">
      <rect x="0" y="400" width="1600" height="140" fill="transparent"/>
      <circle data-anchor="dnahelix" cx="1420" cy="425" r="1" fill="none"/>
      <g id="tx-rungs"></g>
      <path id="tx-s1" stroke="${C.dna}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path id="tx-s2" stroke="${C.dna2}" stroke-width="7" fill="none" stroke-linecap="round"/>
    </g>
    <g data-node="promoter" data-color="${C.prot}" data-label="${T2('Promoter (TATA-box)', 'Promoter (TATA box)')}">
      <rect x="112" y="432" width="150" height="76" rx="10" fill="rgba(155,123,255,.10)" stroke="${C.prot}" stroke-dasharray="5 4"/>
      <circle data-anchor="promoter" cx="187" cy="636" r="1" fill="none"/>
    </g>
    <g data-node="capping" data-nolabel data-color="${C.prot2}"><g id="tx-capenz"></g></g>
    <g data-node="capping" data-color="${C.rna}" data-label="${T2("5′-cap (m⁷G)", "5′ cap (m⁷G)")}"><g id="tx-cap"></g></g>
    <g data-node="rnapol" data-color="${C.prot}" data-label="${T2('RNA-polymerase II', 'RNA polymerase II')}">
      <g id="tx-pol">
        ${polII(0, -9, 172, 152, { gul: 100, vul: .2, uit: .4, diep: .82, seed: 77, ...CTDO })}<!-- app-vorm van Pol II (bio.js): de bel met het RNA–DNA-hybride ligt in de geul -->
        <g id="tx-ctdp"></g>
        <text id="tx-ctdlab" x="40" y="208" fill="${C.muted}" font-size="18" font-family="Inter">CTD (YSPTSPS)×52</text>
        <circle data-anchor="rnapol" cx="0" cy="-184" r="1" fill="none"/>
        <circle id="tx-act" cx="96" cy="0" r="7" fill="#fff" opacity=".85" filter="url(#glow)"/>
      </g>
    </g>
    <!-- factoren boven Pol II: de omtrek van Pol II loopt niet door hun labels -->
    <g data-node="promoter" data-nolabel data-color="${C.prot}"><text id="tx-tata" x="170" y="592" text-anchor="middle" font-family="JetBrains Mono" font-size="18" fill="#c9b8ff">TATAAAA</text>
    <g id="tx-gtf"></g></g>
    <g data-node="supercoiling" data-color="${C.dna2}" data-label="${T2('Supercoiling', 'Supercoiling')}"><g id="tx-sc"></g><circle id="tx-scA" data-anchor="supercoiling" cx="-99" cy="-99" r="1" fill="none" opacity="0"/></g>
    <g font-family="JetBrains Mono, monospace" font-size="16" fill="${C.text}">
      <text x="44" y="408">5′</text><text x="1545" y="408">3′</text><text x="44" y="560">3′</text><text x="1545" y="560">5′</text>
    </g>
    <g id="tx-strandlab" font-family="Inter" font-size="18">
      <text x="300" y="392" fill="${C.dna}">${T2("coderende streng (niet-matrijs) 5′→3′", "coding (non-template) strand 5′→3′")}</text>
      <text x="300" y="566" fill="${C.dna2}">${T2("matrijsstreng (template) 3′→5′ — wordt gelezen", "template strand 3′→5′ — is read")}</text>
    </g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    const n = Math.floor((1560 - X0) / BP);
    const seq = Array.from({ length: n }, (_, i) => GENE[i % GENE.length]);
    let open = 0, polX = START;
    const sep = x => { const d = Math.abs(x - polX); return open * (d < PW ? 1 : d < PW + 60 ? 1 - (d - PW) / 60 : 0); };
    const s1y = x => CY - A * Math.sin(K * x) * (1 - sep(x)) - 78 * sep(x) ** 1.5;
    const s2y = x => CY + A * Math.sin(K * x + 2.3) * (1 - sep(x)) + 60 * sep(x) ** 1.5;
    const pth = f => { let d = ''; for (let x = X0; x <= 1560; x += 6) d += `${x === X0 ? 'M' : 'L'}${x},${f(x).toFixed(1)}`; return d; };
    return {
      update(t, s) {
        const { step, p } = s;
        polX = lerp(POL[step], POL[step + 1], step >= 3 ? p : 0);
        open = step < 2 ? 0 : step === 2 ? ease(sub(p, 0, .5)) : 1;
        const polOp = step === 0 ? 0 : step === 1 ? ease(sub(p, .35, .6)) : 1;
        $('tx-s1').setAttribute('d', pth(s1y));
        $('tx-s2').setAttribute('d', pth(s2y));
        const active = polX + 96;
        let rungs = '';
        for (let i = 0; i < n; i++) {
          const x = X0 + 10 + i * BP, sp = sep(x), b = seq[i], m = COMP[b];
          if (sp < .05) {
            const y1 = s1y(x), y2 = s2y(x), ym = (y1 + y2) / 2;
            rungs += `<line x1="${x}" y1="${f1(y1)}" x2="${x}" y2="${f1(ym)}" stroke="${BASE[b]}" stroke-width="5"/><line x1="${x}" y1="${f1(ym)}" x2="${x}" y2="${f1(y2)}" stroke="${BASE[m]}" stroke-width="5"/>`;
          } else {
            rungs += `<line x1="${x}" y1="${f1(s1y(x))}" x2="${x}" y2="${f1(s1y(x) + 16)}" stroke="${BASE[b]}" stroke-width="5" opacity="${f1(sp)}"/>`;
            rungs += `<line x1="${x}" y1="${f1(s2y(x))}" x2="${x}" y2="${f1(s2y(x) - 16)}" stroke="${BASE[m]}" stroke-width="5" opacity="${f1(sp)}"/>`;
            if (step === 5 && sp > .97) rungs += txt(x, s2y(x) + 20, m, BASE[m], 13, 'middle', 700, 'JetBrains Mono');   // letters enkel waar de streng vlak in de bel ligt
          }
        }
        $('tx-rungs').innerHTML = rungs;

        // RNA: eerste nucleotiden in stap 2, daarna groeit het mee met Pol II
        const init = step < 2 ? 0 : step === 2 ? 60 * sub(p, .5, 1) : 60;
        const rnaLen = init + (polX - START);
        const hyb = Math.min(rnaLen, 8 * BP), yH = s2y(polX) - 30;
        const pts = [];
        for (let sd = 0; sd <= rnaLen; sd += 4) {
          let x, y;
          if (sd <= 8 * BP) { x = active - sd; y = yH; }
          else if (sd <= 8 * BP + 160) { const u = (sd - 8 * BP) / 160; x = active - 8 * BP - u * 110; y = yH - u * u * 140 - u * 60; }
          else { const u = sd - 8 * BP - 160; x = active - 8 * BP - 110 - u * .82; y = yH - 200 - 34 * Math.sin(u / 55) - u * .12; }
          pts.push([x, y]);
        }
        const d = pts.length > 1 ? pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('') : '';
        $('tx-rna').setAttribute('d', d); $('tx-rna-hit').setAttribute('d', d);
        let rb = '';
        for (let i = 0; i < n; i++) {
          const x = X0 + 10 + i * BP;
          if (x <= active && x >= active - hyb && rnaLen > 0) {
            const rbase = RNA_COMP[COMP[seq[i]]];
            rb += `<line x1="${x}" y1="${f1(yH)}" x2="${x}" y2="${f1(yH + 14)}" stroke="${BASE[rbase]}" stroke-width="5"/>`;
            if (step === 5) rb += txt(x, yH - 8, rbase, BASE[rbase], 13, 'middle', 700, 'JetBrains Mono');
          }
        }
        $('tx-rna-bases').innerHTML = rb;
        $('tx-act').setAttribute('cy', f1(yH + 8 - CY)); $('tx-act').setAttribute('opacity', step < 2 ? 0 : step === 2 ? f1(.85 * sub(p, 0, .5)) : .85);   // actieve plaats pas als de bel open is   // actief centrum: aan het 3′-uiteinde van het RNA, tegen de matrijs

        // cap: verschijnt bij ~25 nt (550 px)
        const end = pts[pts.length - 1] ?? [active, yH];
        const capOn = rnaLen > 25 * BP;
        const capK = capOn ? clamp((rnaLen - 25 * BP) / 60) : 0;
        $('tx-cap').innerHTML = capK > 0 ? `<g transform="translate(${f1(end[0] - 8)} ${f1(end[1])})" opacity="${f1(capK)}"><circle r="19" fill="${C.cap}" stroke="${C.rna}" stroke-width="2"/><text y="5" font-size="14" text-anchor="middle" fill="#3a1a05" font-family="Inter" font-weight="700">m⁷G</text></g>` : '';
        // cappingenzym grijpt het 5′-uiteinde vast in de kap-stap en laat los zodra het kapje erop zit
        const enzK = step === 6 ? ease(sub(p, 0, .2)) : 0;
        $('tx-capenz').innerHTML = ePill(end[0] - 95, end[1], 180, 30, T2('cappingenzym', 'capping enzyme'), C.prot2, enzK, 16);

        // Pol II + CTD-fosforylatie
        const pol = $('tx-pol');
        pol.setAttribute('transform', `translate(${f1(polX)} ${CY})`); pol.setAttribute('opacity', f1(polOp));
        // CTD-cyclus (Hsin & Manley 2012): Ser5-P bij de start, Ser2-P stijgt tijdens de verlenging; naar het 3′-einde daalt Ser5-P en blijft Ser2-P hoog
        const s5 = step >= 2 ? (step === 2 ? sub(p, .3, .6) : step === 8 ? 1 - .75 * sub(p, 0, .6) : 1) : 0, s2 = step >= 7 ? (step === 7 ? sub(p, .4, .8) : 1) : 0;
        $('tx-ctdp').innerHTML = [0, 2, 4].map(i => pill(CTDB[i][0] + 30, CTDB[i][1], 46, 19, 'S5P', '#ffc247', s5, 14)).join('') + [1, 3, 5].map(i => pill(CTDB[i][0] - 30, CTDB[i][1], 46, 19, 'S2P', '#5ad17a', s2, 14)).join('');
        $('tx-tata').setAttribute('opacity', step <= 3 ? 1 : 0);
        $('tx-ctdp').setAttribute('opacity', step === 5 ? 0 : 1);   // stap 6 (sterk ingezoomd): de pil viel half achter de stapbalk
        $('tx-ctdlab').setAttribute('opacity', step === 2 || step === 7 ? 1 : 0);
        $('tx-ctdlab').setAttribute('transform', step === 7 ? 'translate(8 -34)' : step === 2 ? 'translate(0 -36)' : '');   // stap 3: hoger, anders valt het label tegen de onderrand   // stap 8: rechts naast de S5P-pilletjes, vrij van 'positieve supercoils (+)'
        $('tx-strandlab').setAttribute('opacity', step === 0 || step === 8 ? 1 : step === 4 ? f1(sub(p, .85, .95)) : 0);   // pas als Pol II voorbij is
        $('tx-strandlab').setAttribute('transform', step === 4 ? 'translate(-200 0)' : step === 0 ? 'translate(-150 0)' : '');   // stap 1: volledig in beeld; stap 5: links van Pol II   // in stap 5 links van Pol II en het RNA

        // algemene transcriptiefactoren
        const g = [];
        const tbp = step === 0 ? ease(sub(p, .25, .6)) : 1;
        g.push(ePill(187, 425, 118, 30, 'TFIID/TBP', '#8e6cf0', tbp, 15));
        const inS1 = (a, b) => step === 1 ? ease(sub(p, a, b)) : step > 1 && step < 3 ? 1 : step === 3 ? 1 - sub(p, .2, .7) : 0;
        g.push(ePill(120, 520, 64, 24, 'TFIIA', '#6f5bd6', inS1(.05, .25)));
        g.push(ePill(260, 522, 64, 24, 'TFIIB', '#6f5bd6', inS1(.15, .35)));
        // TFIIF en TFIIE liggen tegen Pol II; TFIIH zit op het DNA vóór Pol II, waar XPB het DNA opendraait (He et al. 2016)
        g.push(ePill(START + 142, 388, 64, 24, 'TFIIF', '#5a4bb8', inS1(.35, .6)));
        g.push(ePill(START - 138, 366, 64, 24, 'TFIIE', '#5a4bb8', inS1(.6, .8)));
        g.push(ePill(START + 172, CY - 6, 74, 26, 'TFIIH', '#8e6cf0', inS1(.75, .95)));
        $('tx-gtf').innerHTML = g.join('');

        // supercoils
        const sc = step >= 4 ? (step === 6 ? 1 - sub(p, 0, .2) : 1) : 0;   // stap 7 (kapje, ingezoomd): de supercoil-labels vielen rechts buiten beeld en horen er niet bij
        const SD = step === 7 ? 275 : 230;   // stap 8: labels iets verder uit elkaar, vrij van de CTD-staart
        { const a = $('tx-scA'); a.setAttribute('cx', f1(polX + (step === 7 ? -SD : SD))); a.setAttribute('cy', 612); a.setAttribute('opacity', f1(sc)); }   // knop boven de +-supercoils, niet over de CTD
        $('tx-sc').innerHTML = sc > .01 ? `<g opacity="${f1(sc)}">
          <g transform="translate(${f1(polX + SD)} 640)"><circle r="17" fill="none" stroke="${C.dna2}" stroke-width="2"/><text y="6" text-anchor="middle" fill="${C.dna2}" font-size="18" font-family="Inter">+</text></g>
          <g transform="translate(${f1(polX - SD)} 640)"><circle r="17" fill="none" stroke="${C.dna2}" stroke-width="2"/><text y="6" text-anchor="middle" fill="${C.dna2}" font-size="20" font-family="Inter">−</text></g>
          ${txt(polX + SD, 684, T2('strakker opgedraaid (+)', 'wound tighter (+)'), C.muted, step === 7 ? 22 : 18, 'middle', step === 7 ? 700 : 400)}${txt(polX - SD, 684, T2('losser (−)', 'looser (−)'), C.muted, step === 7 ? 22 : 18, 'middle', step === 7 ? 700 : 400)}</g>` : '';
        if (step === 7) {
          // het knip-enzym (topo-isomerase) gaat op het strakke DNA vóór het enzym zitten, knipt het even door en laat het losser draaien
          const tx = polX + 330, kIn = ease(sub(p, .15, .35)), cut = sub(p, .45, .6), spin = ease(sub(p, .7, .85));
          let tp = `<g opacity="${f1(kIn)}" transform="translate(0 ${f1(-60 * (1 - kIn))})">` + ePill(tx, CY, 120, 56, T2('topo', 'topo'), '#e0a040', 1, 22) + '</g>';
          if (cut > 0 && cut < 1) tp += `<circle cx="${f1(tx)}" cy="${CY}" r="${f1(20 + 50 * cut)}" fill="none" stroke="#fff" stroke-width="4" opacity="${f1(1 - cut)}"/>`;
          tp += `<g opacity="${f1(sub(p, .45, .55) * (1 - sub(p, .64, .72)))}">${txt(tx, CY + 118, T2('✂ knipt even', '✂ cuts briefly'), '#fff', 24, 'middle', 800)}</g>`;
          if (spin > 0) tp += `<g opacity="${f1(spin)}"><path d="M${f1(tx - 70)},${CY + 40} A 80 34 0 0 0 ${f1(tx + 70)},${CY + 40}" stroke="#e0a040" stroke-width="4" fill="none" marker-end="url(#arrow)"/>${txt(tx, CY + 118, T2('→ DNA weer losser', '→ DNA looser again'), C.ok, 24, 'middle', 800)}</g>`;
          tp += `<g opacity="${f1(kIn)}">${txt(tx, CY - 150, T2('knip-enzym', 'cutting enzyme'), '#e0a040', 28, 'middle', 800)}${txt(tx, CY - 124, '(topo-isomerase)', C.muted, 18, 'middle', 600)}</g>`;
          $('tx-sc').innerHTML += tp;
        }
      },
    };
  },
};
