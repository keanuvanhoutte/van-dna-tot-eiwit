import { C, L, T2, svgOpen, txt, pill, cam, FULL, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { NEW, PRIMER, seg, pth, endl, prot, tag, arrow, ePill } from './_draw.js';
import { eiwitPad } from '../../bio.js';

/*
 * Overzicht van DNA-replicatie in een stuk van een menselijk chromosoom.
 * Bovenste ouderstreng 5'→3' (links→rechts), onderste 3'→5'.
 * Per replicatiebel: bovenaan links van de origin continu (leidend voor de linkervork), rechts fragmenten;
 * onderaan rechts continu (leidend voor de rechtervork), links fragmenten. CMG zit op de leidende-streng-matrijs.
 */
const CY = 470, G = 16, H = 48, X0 = 60, X1 = 1540, RAMP = 34, LAGGAP = 46, PER = 72;
const O = [330, 800, 1270];
const FIRE = [3.0, 0.6, 3.8];          // vuurtijdstip per origin (in "τ"), O2 vuurt eerst
const R = 80;                          // vorksnelheid in px per τ
const TAU = [[0, 0], [0, 0], [0, 1.3], [1.3, 3], [3, 4.6], [4.6, 8], [8, 8]];   // τ-bereik per stap
const XM = 1163, TM = 5.1375;          // ontmoetingspunt (x, τ) van de vorken van origin 2 en 3 (zie forks())

function forks(tau) {
  // halve breedte per origin, begrensd door de buren (vorken die elkaar ontmoeten stoppen daar)
  const w = O.map((o, i) => Math.max(0, R * (tau - FIRE[i])));
  const b = O.map((o, i) => ({ o, on: tau > FIRE[i], xl: o - w[i], xr: o + w[i], ml: false, mr: false }));
  for (let i = 0; i < 2; i++) {
    const a = b[i], c = b[i + 1];
    if (a.on && c.on && a.xr >= c.xl) {
      const m = a.o + (() => { // ontmoetingspunt: gelijke snelheid, verschillend starttijdstip
        const tm = (c.o - a.o + R * FIRE[i] + R * FIRE[i + 1]) / (2 * R);
        return R * (tm - FIRE[i]);
      })();
      a.xr = m; c.xl = m; a.mr = true; c.ml = true;
    }
  }
  for (const x of b) { if (x.xl <= X0) { x.xl = X0 - 40; x.ml = true; } if (x.xr >= X1) { x.xr = X1 + 40; x.mr = true; } }
  return b;
}
function sepAt(x, b) {
  let s = 0;
  for (const q of b) {
    if (!q.on || x < q.xl || x > q.xr) continue;
    const l = q.ml ? 1 : clamp((x - q.xl) / RAMP), r = q.mr ? 1 : clamp((q.xr - x) / RAMP);
    s = Math.max(s, Math.min(l, r));
  }
  return s;
}
const ys = s => { const e = s * s * (3 - 2 * s); return [CY - G / 2 - H * e, CY + G / 2 + H * e]; };

const S = (dur, c, nl, en, tnl, ten) => ({ dur, cam: c, title: { nl, en }, text: { nl: tnl, en: ten } });

export default {
  id: 'replicatie',
  title: { nl: 'DNA-replicatie', en: 'DNA replication' },
  scale: { nl: '≈ 100 kb van een chromosoom', en: '≈ 100 kb of a chromosome' },
  time: { nl: 'S-fase ≈ enkele uren; vork ≈ 1–3 kb/min', en: 'S phase ≈ several hours; fork ≈ 1–3 kb/min' },
  org: { nl: 'mens (Meselson–Stahl: E. coli)', en: 'human (Meselson–Stahl: E. coli)' },
  legend: [[C.dna, { nl: 'ouderstreng', en: 'parental strand' }], [C.dna2, { nl: 'ouderstreng (complementair)', en: 'parental strand (complementary)' }],
    [NEW, { nl: 'nieuw DNA', en: 'new DNA' }], [PRIMER, { nl: 'RNA-primer', en: 'RNA primer' }], [C.prot, { nl: 'eiwitten (ORC, MCM, CMG…)', en: 'proteins (ORC, MCM, CMG…)' }], [C.histone, { nl: 'nucleosomen', en: 'nucleosomes' }]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">Klik op een replicatievork om in te zoomen op het replisoom.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">Click a replication fork to zoom in on the replisome.</p>' },
  simplified: {
    nl: 'Niet op schaal: gebruikte origins liggen in menselijke cellen gemiddeld ruwweg 100–200 kb uit elkaar en een Okazaki-fragment is ~200 nt, veel kleiner dan hier getekend. Het DNA is als ladder getekend, zonder helix, chromatine en supercoiling. De proef van Meselson & Stahl (1958) gebeurde met E. coli; het semi-conservatieve principe geldt voor alle cellen. Van het vuren van origins toont de animatie enkel DDK/CDK, Cdc45 en GINS (o.a. TopBP1, Treslin–MTBP, RecQL4, Mcm10 en Pol ε weggelaten).',
    en: 'Not to scale: in human cells the origins that fire are on average roughly 100–200 kb apart and an Okazaki fragment is ~200 nt, much smaller than drawn. The DNA is drawn as a ladder, without helix, chromatin or supercoiling. The Meselson & Stahl experiment (1958) was done with E. coli; the semi-conservative principle applies to all cells. For origin firing only DDK/CDK, Cdc45 and GINS are shown (e.g. TopBP1, Treslin–MTBP, RecQL4, Mcm10 and Pol ε are omitted).' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: C.muted, t: { nl: 'ouder', en: 'parent' }, m: ['elke dochter: 1 oude + 1 nieuwe streng', 'each daughter: 1 old + 1 new strand'], d: { nl: 'De oorspronkelijke DNA-molecule. De twee strengen gaan uit elkaar en elk krijgt een nieuwe partner (turquoise).', en: 'The original DNA molecule. The two strands separate and each gets a new partner (turquoise).' },
      p: { nl: 'Semi-conservatieve replicatie: elke dochterduplex bevat één ouderstreng en één nieuw gesynthetiseerde streng.', en: 'Semi-conservative replication: each daughter duplex contains one parental and one newly synthesised strand.' } },
    { c: C.text, t: { nl: 'proef: DNA sorteren op gewicht', en: 'experiment: sorting DNA by weight' }, m: ['(buisje met CsCl-oplossing)', '(tube with CsCl solution)', 'zwaar DNA zakt dieper', 'heavy DNA sinks lower', 'start', 'na 1 deling', 'after 1 division', 'na 2 delingen', 'after 2 divisions', 'na 1 deling: alleen de band "half"', 'after 1 division: only the "half" band'], d: { nl: 'Een proef uit 1958: bacteriën groeiden eerst met zware bouwstoffen, daarna met lichte. In een buisje zakt zwaarder DNA dieper. Na 1 deling is er alleen half-zwaar DNA.', en: 'An experiment from 1958: bacteria first grew with heavy building materials, then with light ones. In a tube heavier DNA sinks lower. After 1 division there is only half-heavy DNA.' },
      p: { nl: 'Meselson & Stahl (E. coli, ¹⁵N → ¹⁴N), scheiding in een CsCl-dichtheidsgradiënt; één band met intermediaire dichtheid na één generatie bewijst semi-conservatieve replicatie.', en: 'Meselson & Stahl (E. coli, ¹⁵N → ¹⁴N), separation in a CsCl density gradient; a single band of intermediate density after one generation proves semi-conservative replication.' } },
    { c: C.dna, t: { nl: 'zwaar', en: 'heavy' }, m: ['2 oude strengen', '2 old strands'], d: { nl: 'Band met DNA waarvan beide strengen oud (zwaar) zijn.', en: 'Band with DNA whose two strands are both old (heavy).' },
      p: { nl: '¹⁵N/¹⁵N-DNA, hoogste dichtheid.', en: '¹⁵N/¹⁵N DNA, highest density.' } },
    { c: '#8fb0e8', t: 'half', m: ['1 oude + 1 nieuwe streng', '1 old + 1 new strand'], d: { nl: 'Band met DNA dat half oud, half nieuw is.', en: 'Band with DNA that is half old, half new.' },
      p: { nl: 'Hybride ¹⁵N/¹⁴N-DNA, intermediaire dichtheid.', en: 'Hybrid ¹⁵N/¹⁴N DNA, intermediate density.' } },
    { c: NEW, t: { nl: 'licht', en: 'light' }, m: ['2 nieuwe strengen', '2 new strands'], d: { nl: 'Band met DNA waarvan beide strengen nieuw (licht) zijn; verschijnt pas na 2 delingen.', en: 'Band with DNA whose two strands are both new (light); appears only after 2 divisions.' },
      p: { nl: '¹⁴N/¹⁴N-DNA, laagste dichtheid; vanaf de tweede generatie.', en: '¹⁴N/¹⁴N DNA, lowest density; from the second generation on.' } },
    { c: C.dna, t: { nl: 'ouderstreng', en: 'parental strand' }, m: ['5′', '3′'], d: { nl: 'De twee oude strengen (blauw en lichtblauw). Ze lopen in tegengestelde richting (5′ en 3′ aan de uiteinden).', en: 'The two old strands (blue and light blue). They run in opposite directions (5′ and 3′ at the ends).' },
      p: { nl: 'Antiparallelle ouderstrengen; beide dienen als matrijs.', en: 'Antiparallel parental strands; both serve as templates.' } },
    { c: C.muted, t: 'origin', m: ['vroege origin: grote bel · latere: kleinere bellen, die ermee versmelten', 'early origin: large bubble · later: smaller bubbles that merge with it'], d: { nl: 'Een startplaats waar het kopiëren begint. Een chromosoom heeft er veel; ze starten niet allemaal tegelijk.', en: 'A starting point where copying begins. A chromosome has many; they do not all start at once.' },
      p: { nl: 'Replicatie-origin; eukaryote chromosomen vuren vele origins volgens een vroeg/laat-programma, en niet elke gelicentieerde origin wordt gebruikt.', en: 'Replication origin; eukaryotic chromosomes fire many origins in an early/late programme, and not every licensed origin is used.' } },
    { c: C.prot3, t: 'ORC', d: { nl: 'Het eerste eiwit op de startplaats: het herkent de plek en zet de klaarleggers aan het werk.', en: 'The first protein at the starting point: it recognises the spot and puts the loaders to work.' },
      p: { nl: 'Origin-herkenningscomplex (ORC1–6), bindt in late mitose en G1 aan de origin.', en: 'Origin recognition complex (ORC1–6), binds the origin in late mitosis and G1.' } },
    { c: C.prot2, t: 'Cdc6', m: ['Cdt1'], d: { nl: 'Twee helpers die samen met ORC de ringen rond het DNA leggen. Daarna gaan ze weg.', en: 'Two helpers that place the rings around the DNA together with ORC. Then they leave.' },
      p: { nl: 'Laadfactoren Cdc6 en Cdt1: laden samen met ORC MCM2-7 op dubbelstrengig DNA (licentie).', en: 'Loading factors Cdc6 and Cdt1: together with ORC they load MCM2-7 onto double-stranded DNA (licensing).' } },
    { c: C.prot, t: 'MCM', m: ['MCM2-7-dubbelhexameer (inactief) rond dsDNA', 'MCM2-7 double hexamer (inactive) around dsDNA'], d: { nl: 'Twee ringen rond het dubbele DNA. Ze liggen klaar, maar doen nog niets.', en: 'Two rings around the double DNA. They lie ready, but do nothing yet.' },
      p: { nl: 'Inactieve MCM2-7-dubbelhexameer rond dsDNA: het pre-replicatiecomplex.', en: 'Inactive MCM2-7 double hexamer around dsDNA: the pre-replicative complex.' } },
    { c: '#e0708f', t: 'DDK', m: ['CDK'], d: { nl: 'Twee schakel-enzymen (kinasen) die het startsein geven: ze zetten merktekens zodat de ringen aangezet worden.', en: 'Two switch enzymes (kinases) that give the go signal: they add marks so the rings are switched on.' },
      p: { nl: 'Kinasen DDK (Cdc7–Dbf4) en S-CDK; hun fosforylering laat Cdc45 en GINS binden (vuren van de origin).', en: 'Kinases DDK (Cdc7–Dbf4) and S-CDK; their phosphorylation lets Cdc45 and GINS bind (origin firing).' } },
    { c: '#b07cf0', t: 'Cdc45', m: ['GINS'], d: { nl: 'Twee extra eiwitten die op elke ring gaan zitten en hem zo aanzetten.', en: 'Two extra proteins that sit on each ring and so switch it on.' },
      p: { nl: 'Cdc45 en GINS vormen met MCM2-7 het actieve CMG-helicase.', en: 'Cdc45 and GINS form the active CMG helicase together with MCM2-7.' } },
    { c: C.prot, t: { nl: 'ritsmachine (helicase)', en: 'unzipping machine (helicase)' }, m: ['CMG'], d: { nl: 'De aangezette ring (paars) ritst het DNA open en loopt weg van de startplaats.', en: 'The switched-on ring (purple) unzips the DNA and moves away from the starting point.' },
      p: { nl: 'CMG-helicase (Cdc45–MCM2-7–GINS), loopt 3′→5′ over de matrijs van de leidende streng.', en: 'CMG helicase (Cdc45–MCM2-7–GINS), translocating 3′→5′ on the leading-strand template.' } },
    { c: C.text, t: { nl: 'vork', en: 'fork' }, m: ['twee vorken', 'two forks', 'de vorken raken elkaar: kopiëren stopt', 'the forks meet: copying stops'], d: { nl: 'De plek waar het DNA openritst. Elke startplaats krijgt twee vorken die uit elkaar lopen; waar twee vorken elkaar raken, stopt het kopiëren.', en: 'The spot where the DNA is unzipped. Each starting point gets two forks that move apart; where two forks meet, copying stops.' },
      p: { nl: 'Replicatievork; bidirectionele replicatie vanuit elke origin, terminatie waar convergerende vorken elkaar ontmoeten.', en: 'Replication fork; bidirectional replication from each origin, termination where converging forks meet.' } },
    { c: NEW, t: { nl: 'leidende streng', en: 'leading strand' }, d: { nl: 'Nieuwe streng (turquoise) die in één stuk meegroeit met de vork.', en: 'New strand (turquoise) that grows in one piece along with the fork.' },
      p: { nl: 'Continu 5′→3′ gesynthetiseerd in de richting van de vorkbeweging.', en: 'Synthesised continuously 5′→3′ in the direction of fork movement.' } },
    { c: NEW, t: { nl: 'Okazaki-fragmenten', en: 'Okazaki fragments' }, d: { nl: 'De andere nieuwe streng groeit in korte stukjes, telkens met een klein startstukje (RNA-primer, oranje uiteinde).', en: 'The other new strand grows in short pieces, each with a small starter piece (RNA primer, orange end).' },
      p: { nl: 'Volgende streng, discontinu gesynthetiseerd in fragmenten van ≈ 200 nt, elk met een RNA-primer.', en: 'Lagging strand, synthesised discontinuously in fragments of ≈ 200 nt, each with an RNA primer.' } },
    { c: C.prot2, t: { nl: 'DNA-polymerase', en: 'DNA polymerase' }, d: { nl: 'De kleine paarse bolletjes aan het groeiende uiteinde van elke nieuwe streng, vlak achter de ritsmachine: zij plakken de nieuwe letters aan.', en: 'The small purple blobs at the growing end of each new strand, just behind the unzipping machine: they add the new letters.' },
      p: { nl: 'Replicatieve polymerasen aan de vork: Pol ε op de leidende streng (vlak achter de CMG), Pol δ op het nieuwste Okazaki-fragment.', en: 'Replicative polymerases at the fork: Pol ε on the leading strand (right behind CMG), Pol δ on the newest Okazaki fragment.' } },
    { c: C.ok, t: 'ligase', m: ['lijm-enzym (ligase) dicht de laatste naden', 'glue enzyme (ligase) seals the last nicks'], d: { nl: 'Het lijm-enzym dat de laatste naden tussen de stukjes nieuw DNA dichtplakt.', en: 'The glue enzyme that seals the last seams between the pieces of new DNA.' },
      p: { nl: 'DNA-ligase I sluit de nicks tussen Okazaki-fragmenten en bij de terminatie.', en: 'DNA ligase I seals the nicks between Okazaki fragments and at termination.' } },
    { c: C.histone, t: { nl: 'nucleosomen', en: 'nucleosomes' }, d: { nl: 'De grijze bolletjes: eiwitspoelen waar het nieuwe DNA meteen weer omheen gewikkeld wordt.', en: 'The grey blobs: protein spools that the new DNA is wrapped around again straight away.' },
      p: { nl: 'Nucleosomen worden achter de vork opnieuw gevormd uit oude en nieuwe histonen.', en: 'Nucleosomes are reassembled behind the fork from old and new histones.' } },
    { c: C.text, t: { nl: 'zusterchromatide 1: oud + nieuw', en: 'sister chromatid 1: old + new' }, m: ['zusterchromatide 2: nieuw + oud', 'sister chromatid 2: new + old'], d: { nl: 'De twee identieke kopieën, elk met één oude en één nieuwe streng.', en: 'The two identical copies, each with one old and one new strand.' },
      p: { nl: 'Zusterchromatiden: twee identieke duplexen na de S-fase.', en: 'Sister chromatids: two identical duplexes after S phase.' } },
    { c: '#ffc247', t: { nl: 'cohesine', en: 'cohesin' }, d: { nl: 'Een eiwitring (geel) die de twee kopieën bij elkaar houdt tot de celdeling.', en: 'A protein ring (yellow) that holds the two copies together until cell division.' },
      p: { nl: 'Cohesinecomplex, zorgt voor zusterchromatidecohesie tot de anafase.', en: 'Cohesin complex, maintains sister chromatid cohesion until anaphase.' } },
  ],
  steps: [
    S(9000, cam(800, 440, 1500), 'Half oud, half nieuw', 'Half old, half new',
      'Elke nieuwe DNA-molecule bestaat uit één oude en één nieuwe streng. Een proef uit 1958 bewees dat.',
      'Each new DNA molecule has one old and one new strand. An experiment in 1958 proved this.'),
    S(8000, cam(800, 440, 620), 'Startplaatsen worden klaargezet', 'Start sites are prepared',
      'Vóór het kopiëren leggen eiwitten twee ringen rond het DNA, op een startplaats (origin). Ze doen nog niets.',
      'Before copying starts, proteins place two rings around the DNA at a start site (origin). They are still inactive.'),
    S(9000, cam(800, 458, 640), 'Het kopiëren begint', 'Copying starts',
      'Extra eiwitten binden op de ringen en zetten ze aan. Die ritsen nu het DNA open en lopen van elkaar weg.',
      'Extra proteins bind to the rings and switch them on. They now unzip the DNA and move away from each other.'),
    S(9000, cam(800, 450, 820), 'Een bel met twee vorken', 'A bubble with two forks',
      'Twee vorken lopen uit elkaar. Aan elke vork groeit één nieuwe streng in één stuk, de andere in korte stukjes.',
      'Two forks move apart. At each fork one new strand grows in one piece, the other in short pieces.'),
    S(8000, FULL, 'Veel startplaatsen', 'Many start sites',
      'Een chromosoom heeft veel startplaatsen. Ze starten niet allemaal tegelijk, en sommige worden niet gebruikt.',
      'A chromosome has many start sites. They do not all start at once, and some are not used.'),
    S(9000, cam(XM, 482, 720), 'De vorken komen samen', 'The forks meet',
      'Waar twee vorken elkaar raken, stopt het kopiëren. Een enzym (DNA-ligase) plakt de laatste stukjes vast.',
      'Where two forks meet, copying stops. An enzyme (DNA ligase) joins the last pieces together.'),
    S(8000, cam(800, 480, 1620), 'Twee identieke kopieën', 'Two identical copies',
      'Er zijn nu twee identieke DNA-moleculen (zusterchromatiden). Een eiwitring houdt ze samen.',
      'There are now two identical DNA molecules (sister chromatids). A protein ring holds them together.'),
  ],
  svg() {
    return svgOpen() + `
    <g id="rp-ms"></g>
    <g data-node="dnahelix" data-nolabel data-color="${C.dna}"><g id="rp-dna"></g></g>
    <g data-node="replisoom" data-color="${C.prot}" data-label="${T2('Replicatievork → replisoom', 'Replication fork → replisome')}">
      <g id="rp-forks"></g><circle id="rp-fanchor" data-anchor="replisoom" cx="-99" cy="-99" r="1" fill="none"/>
    </g>
    <g data-node="origins" data-color="${C.prot}" data-label="${T2('Startplaats in 3D (echte structuur)', 'Starting point in 3D (real structure)')}"><g id="rp-prot"></g><circle id="rp-oanchor" data-anchor="origins" cx="-99" cy="-99" r="1" fill="none"/></g>
    <g data-node="nucleosoom" data-color="${C.histone}" data-label="${T2('Nucleosomen', 'Nucleosomes')}"><g id="rp-nuc"></g><circle id="rp-nanchor" data-anchor="nucleosoom" cx="-99" cy="-99" r="1" fill="none"/></g>
    <g data-node="chromosoom" data-nolabel data-color="#ffc247"><g id="rp-coh"></g></g>
    <g id="rp-lbl"></g>
    <g data-node="chromosoom" data-nolabel data-color="${C.dna}" data-label="${T2('↑ Chromosoom', '↑ Chromosome')}">
      <rect x="60" y="786" width="340" height="52" rx="26" fill="rgba(79,143,247,.15)" stroke="${C.dna}" stroke-width="2"/>
      ${txt(230, 819, T2("↑ terug naar het chromosoom", "↑ back to the chromosome"), C.text, 21)}
    </g>
    <g data-node="telomeren" data-nolabel data-color="${C.dna2}" data-label="${T2('Chromosoomuiteinden: telomeren', 'Chromosome ends: telomeres')}">
      <rect x="1200" y="786" width="340" height="52" rx="26" fill="rgba(156,192,255,.12)" stroke="${C.dna2}" stroke-width="2"/>
      ${txt(1370, 819, T2("uiteinden → telomeren", "ends → telomeres"), C.text, 21)}
    </g>
    <g data-node="herstel" data-nolabel data-color="${C.ok}" data-label="${T2('Fouten & schade → herstel', 'Errors & damage → repair')}">
      <rect x="630" y="786" width="340" height="52" rx="26" fill="rgba(127,220,106,.12)" stroke="${C.ok}" stroke-width="2"/>
      ${txt(800, 819, T2("fouten → DNA-herstel", "errors → DNA repair"), C.text, 21)}
    </g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    return {
      update(t, s) {
        const { step, p } = s;
        /* ---------- stap 0: Meselson–Stahl ---------- */
        const ms = step === 0 ? 1 : 0;
        let m = '';
        if (ms) {
          const k1 = ease(sub(p, .1, .45)), k2 = ease(sub(p, .45, .8));
          // oudermolecule
          m += tag(330, 150, T2('ouder', 'parent'), C.muted, 22);
          m += seg(130, 190, 530, 190, C.dna, 9) + seg(130, 218, 530, 218, C.dna2, 9);
          // strengen gaan uit elkaar en krijgen elk een nieuwe partner
          const yA = lerp(190, 330, k1), yB = lerp(218, 470, k1);
          m += `<g opacity="${f1(k1)}">` + seg(130, yA, 530, yA, C.dna, 9) + seg(130, yA + 28, 530, yA + 28, NEW, 9, k2) +
               seg(130, yB, 530, yB, NEW, 9, k2) + seg(130, yB + 28, 530, yB + 28, C.dna2, 9) + '</g>';
          m += arrow(330, 240, 330, 300, C.muted, 3, k1);
          m += tag(330, 565, T2('elke dochter: 1 oude + 1 nieuwe streng', 'each daughter: 1 old + 1 new strand'), C.text, 22, 'middle', k2);
          // proef: DNA sorteren op gewicht in een buisje (CsCl-dichtheidsgradiënt). Oud DNA = zwaar (¹⁵N), nieuw = licht (¹⁴N).
          const tubes = [[820, T2('start', 'start'), [['H', 1]]], [1000, T2('na 1 deling', 'after 1 division'), [['M', 1]]], [1180, T2('na 2 delingen', 'after 2 divisions'), [['M', 1], ['L', 1]]]];
          const by = { H: 430, M: 360, L: 290 };
          m += tag(1000, 140, T2('proef: DNA sorteren op gewicht', 'experiment: sorting DNA by weight'), C.text, 22);
          m += tag(1000, 170, T2('(buisje met CsCl-oplossing)', '(tube with CsCl solution)'), C.muted, 18);
          // pijl: zwaar DNA zakt dieper
          m += arrow(735, 215, 735, 470, C.muted, 3.5) +
               `<text x="712" y="342" font-size="19" font-weight="600" font-family="Inter" fill="${C.text}" text-anchor="middle" transform="rotate(-90 712 342)">${T2('zwaar DNA zakt dieper', 'heavy DNA sinks lower')}</text>`;
          tubes.forEach(([x, lb, bands], i) => {
            const op = i === 0 ? 1 : i === 1 ? ease(sub(p, .3, .5)) : ease(sub(p, .6, .8));
            m += `<g opacity="${f1(op)}"><rect x="${x - 40}" y="190" width="80" height="300" rx="36" fill="rgba(147,160,187,.08)" stroke="${C.muted}" stroke-width="2"/>`;
            for (const [b] of bands) m += `<rect x="${x - 32}" y="${by[b] - 7}" width="64" height="14" rx="7" fill="${b === 'H' ? C.dna : b === 'M' ? '#8fb0e8' : NEW}"/>`;
            m += txt(x, 528, lb, C.text, 20) + '</g>';
          });
          // banden benoemd: wat zit er in elke band (kleuren = strengen links)
          const band = (y, nm, ds, col, op) => `<g opacity="${f1(op)}">` + txt(1240, y, nm, col, 24, 'start', 700) + txt(1240, y + 24, ds, C.muted, 18, 'start', 500) + '</g>';
          m += band(294, T2('licht', 'light'), T2('2 nieuwe strengen', '2 new strands'), NEW, ease(sub(p, .6, .8)));
          m += band(364, T2('half', 'half'), T2('1 oude + 1 nieuwe streng', '1 old + 1 new strand'), '#8fb0e8', ease(sub(p, .3, .5)));
          m += band(434, T2('zwaar', 'heavy'), T2('2 oude strengen', '2 old strands'), C.dna, 1);
          m += tag(1030, 610, T2('na 1 deling: alleen de band "half"', 'after 1 division: only the "half" band'), C.text, 22, 'middle', ease(sub(p, .4, .6)));
        }
        $('rp-ms').innerHTML = m;

        /* ---------- stappen 1–6: stuk chromosoom ---------- */
        const on = step >= 1;
        const [ta, tb] = TAU[step];
        const tau = step === 5 ? (p < .4 ? lerp(ta, TM, ease(sub(p, 0, .4))) : lerp(TM, tb, sub(p, .4, 1)))   // eerst ingezoomd tot de twee vorken elkaar raken
                    : lerp(ta, tb, step === 2 ? sub(p, .4, 1) : p);
        const b = forks(tau);
        let dna = '', fk = '';
        if (on) {
          // ouderstrengen
          const top = [], bot = [];
          for (let x = X0; x <= X1; x += 4) { const [a, c] = ys(sepAt(x, b)); top.push([x, a]); bot.push([x, c]); }
          // sporten in niet-gerepliceerd DNA
          for (let x = X0 + 6; x < X1; x += 14) {
            const sp = sepAt(x, b);
            if (sp < .02) dna += seg(x, CY - G / 2, x, CY + G / 2, '#3b4c70', 3);
          }
          dna += pth(top, C.dna, 6) + pth(bot, C.dna2, 6);
          const [yl0, yl1] = ys(sepAt(X0, b)), [yr0, yr1] = ys(sepAt(X1, b));
          dna += endl(X0 - 26, yl0 + 4, "5′", C.dna, 16) + endl(X1 + 26, yr0 + 4, "3′", C.dna, 16) +
                 endl(X0 - 26, yl1 + 8, "3′", C.dna2, 16) + endl(X1 + 26, yr1 + 8, "5′", C.dna2, 16);
          // nieuwe strengen per bel
          const ligAll = step >= 6 || (step === 5 && p > .72);
          const yTopNew = x => ys(sepAt(x, b))[0] + 9, yBotNew = x => ys(sepAt(x, b))[1] - 9;   // nieuwe streng tegen zijn matrijs aan
          const line = (xa, xb, yf, col) => { const pts = []; for (let x = xa; x <= xb; x += 4) pts.push([x, yf(x)]); pts.push([xb, yf(xb)]); return pth(pts, col, 5); };
          for (const q of b) {
            if (!q.on) continue;
            const L0 = q.xl + (q.ml ? 0 : RAMP), R0 = q.xr - (q.mr ? 0 : RAMP);
            if (R0 - L0 < 4) continue;
            // boven: links van de origin continu (leidend), rechts fragmenten (5' rechts)
            const lx0 = Math.max(X0, L0), rx1 = Math.min(X1, R0);
            if (q.o > lx0) dna += line(lx0, Math.min(q.o, rx1), yTopNew, NEW);
            const topLagEnd = Math.min(X1, q.xr - (q.mr ? 0 : LAGGAP));
            let topA = null, botE = null;          // 3′-uiteinde van het nieuwste Okazaki-fragment (daar zit de polymerase)
            for (let k = 0; ; k++) {
              const a = q.o + k * PER, e = a + PER - (ligAll ? 0 : 8);
              if (a >= topLagEnd) break;
              topA = a;
              const ee = Math.min(e, topLagEnd);
              if (ee - a < 10) continue;
              const full = e <= topLagEnd || q.mr;
              dna += line(a, full ? ee : ee, yTopNew, NEW);
              if (!ligAll && full) dna += line(Math.max(a, ee - 10), ee, yTopNew, PRIMER);
            }
            // onder: rechts van de origin continu (leidend), links fragmenten (5' links)
            if (rx1 > q.o) dna += line(Math.max(q.o, lx0), rx1, yBotNew, NEW);
            const botLagEnd = Math.max(X0, q.xl + (q.ml ? 0 : LAGGAP));
            for (let k = 0; ; k++) {
              const e = q.o - k * PER, a = e - PER + (ligAll ? 0 : 8);
              if (e <= botLagEnd) break;
              botE = e;
              const aa = Math.max(a, botLagEnd);
              if (e - aa < 10) continue;
              const full = a >= botLagEnd || q.ml;
              dna += line(aa, e, yBotNew, NEW);
              if (!ligAll && full) dna += line(aa, Math.min(e, aa + 10), yBotNew, PRIMER);
            }
            /* DNA-polymerasen aan de vork, op het groeiende 3′-uiteinde van elke nieuwe streng, achter de CMG:
               leidende streng vlak achter de CMG, volgende streng op het nieuwste Okazaki-fragment */
            const qi = b.indexOf(q);
            if (!ligAll && tau - FIRE[qi] >= .4 && R0 - L0 > 40) {
              const pol = (x, y, sd) => `<path d="${eiwitPad(x, y, 12, 10, sd, .1)}" fill="${C.prot2}" fill-opacity=".9" stroke="#b9a6ff" stroke-width="1.5"/>`;
              if (!q.mr && q.xr < X1) { dna += pol(rx1, yBotNew(rx1) + 4, 51); if (topA !== null && topA > q.o) dna += pol(topA, yTopNew(topA) - 4, 52); }
              if (!q.ml && q.xl > X0) { dna += pol(lx0, yTopNew(lx0) - 4, 53); if (botE !== null && botE < q.o) dna += pol(botE, yBotNew(botE) + 4, 54); }
            }
          }
          // vorken: CMG op de leidende-streng-matrijs
          let first = null;
          b.forEach((q, i) => {
            if (!q.on || tau - FIRE[i] < .4) return;
            if (!q.mr && q.xr < X1) { const y = ys(sepAt(q.xr - 12, b))[1]; fk += `<g transform="translate(${f1(q.xr - 10)} ${f1(y)}) rotate(-30)"><path d="${eiwitPad(0, 0, 14, 22, 21, .1)}" fill="${C.prot}" fill-opacity=".3" stroke="${C.prot}" stroke-width="3"/></g>`; first ??= [q.xr - 10, y - 60]; }
            if (!q.ml && q.xl > X0) { const y = ys(sepAt(q.xl + 12, b))[0]; fk += `<g transform="translate(${f1(q.xl + 10)} ${f1(y)}) rotate(-30)"><path d="${eiwitPad(0, 0, 14, 22, 22, .1)}" fill="${C.prot}" fill-opacity=".3" stroke="${C.prot}" stroke-width="3"/></g>`; }
          });
          const an = $('rp-fanchor');
          if (first && step >= 3 && step <= 4) { an.setAttribute('cx', f1(first[0])); an.setAttribute('cy', f1(CY - 48)); }   // recht boven de vork, boven de strengen (niet op een andere vork) else { an.setAttribute('cx', -99); an.setAttribute('cy', -99); }
          if (step === 3) {
            const q = b[1];
            fk += tag(q.o, CY - 118, T2('origin', 'origin'), C.muted, 17) + seg(q.o, CY - 108, q.o, CY - 70, C.muted, 2);
            fk += arrow(q.o + 150, CY - 150, q.o + 280, CY - 150, C.text, 3.5, sub(p, .2, .4)) + arrow(q.o - 150, CY - 150, q.o - 280, CY - 150, C.text, 3.5, sub(p, .2, .4));
            fk += tag(q.o, CY - 155, T2('twee vorken', 'two forks'), C.text, 18, 'middle', sub(p, .2, .4));
            fk += tag(q.o - 150, CY + 110, T2('leidend ↓ · volgend ↑', 'leading ↓ · lagging ↑'), C.muted, 16, 'middle', 0);
            fk += tag(q.o + 150, CY - 92, T2('Okazaki-fragmenten', 'Okazaki fragments'), NEW, 16, 'middle', sub(p, .5, .7));
            fk += tag(q.o - 150, CY - 92, T2('leidende streng', 'leading strand'), NEW, 16, 'middle', sub(p, .5, .7));
            fk += tag(q.o + 170, CY + 92, T2('leidende streng', 'leading strand'), NEW, 16, 'middle', sub(p, .5, .7));
            fk += tag(q.o - 170, CY + 92, T2('Okazaki-fragmenten', 'Okazaki fragments'), NEW, 16, 'middle', sub(p, .5, .7));
          }
        }
        $('rp-dna').innerHTML = dna;
        $('rp-forks').innerHTML = fk;

        /* ---------- eiwitten van licentie en vuren ---------- */
        let pr = '';
        if (step >= 1 && step <= 4) {
          O.forEach((o, i) => {
            const main = i === 1;
            const lic = step === 1 ? (main ? 1 : 1) : 1;
            const kO = step === 1 && main ? ease(sub(p, .05, .22)) : 1;
            const kC6 = step === 1 && main ? ease(sub(p, .2, .38)) : 1;
            const kM1 = step === 1 && main ? ease(sub(p, .38, .62)) : 1;
            const kM2 = step === 1 && main ? ease(sub(p, .6, .85)) : 1;
            const fired = tau > FIRE[i];
            const k = fired ? clamp((tau - FIRE[i]) / .4) : 0;           // 0→1: dubbelhexameer → twee CMG's aan de vorken
            const q = b[i];
            // ORC/Cdc6/Cdt1 verdwijnen na licentie
            const preOp = step === 1 ? 1 - (main ? sub(p, .86, 1) * .75 : .75) : fired ? 0 : !main && step === 3 ? .25 * (1 - sub(p, 0, .2)) : !main && step === 4 ? .25 * sub(p, 0, .2) : .25;   // in de ingezoomde bel (stap 3) geen half afgesneden labels van de buren
            /* ORC en Cdc6 zitten OP het origin-DNA, naast de MCM-ringen (ORC raakt de linkerring); Cdt1 begeleidt de rechterring */
            pr += ePill(o - 72, CY - 26, 62, 28, 'ORC', C.prot3, kO * preOp * lic, 15);
            pr += ePill(o - 140, CY - 25, 66, 26, 'Cdc6', C.prot2, kC6 * preOp, 14);
            pr += ePill(o + 76, CY - 28, 66, 26, 'Cdt1', C.prot2, (step === 1 && main ? sub(p, .35, .45) * (1 - sub(p, .8, .95)) : 0), 14);
            // MCM-hexameren
            const hex = (x, y, col, op, lbl) => op <= .01 ? '' : `<g opacity="${f1(op)}"><path d="${eiwitPad(x, y, 20, 33, 9, .07)}" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="3"/>${lbl ? txt(x, y + 5, lbl, '#fff', 12) : ''}</g>`;
            if (!fired || k < 1) {
              const xa = lerp(o - 20, q.xr - 10, k), ya = lerp(CY, ys(sepAt(q.xr - 12, b))[1], k);
              const xb = lerp(o + 20, q.xl + 10, k), yb = lerp(CY, ys(sepAt(q.xl + 12, b))[0], k);
              pr += hex(xa, ya, C.prot, kM1, 'MCM') + hex(xb, yb, C.prot, kM2, 'MCM');
              // Cdc45 + GINS
              const kg = step === 2 && main ? ease(sub(p, .2, .42)) : fired ? 1 : 0;
              if (kg > .01) {
                pr += ePill(xa, ya + 46, 58, 22, 'Cdc45', '#b07cf0', kg, 12) + ePill(xa, ya + 70, 52, 22, 'GINS', '#8a6cf0', kg, 12);
                pr += ePill(xb, yb - 46, 58, 22, 'Cdc45', '#b07cf0', kg, 12) + ePill(xb, yb - 70, 52, 22, 'GINS', '#8a6cf0', kg, 12);
              }
            }
            if (main && step === 1) pr += tag(o, CY + 78, T2('MCM2-7-dubbelhexameer (inactief) rond dsDNA', 'MCM2-7 double hexamer (inactive) around dsDNA'), C.text, 16, 'middle', kM2);
            if (main && step === 2) {
              const kk = ease(sub(p, 0, .15)) * (1 - sub(p, .42, .55));
              pr += ePill(o - 150, CY - 120, 64, 28, 'DDK', '#e0708f', kk, 15) + ePill(o + 150, CY - 120, 64, 28, 'CDK', '#e0708f', kk, 15);
              pr += arrow(o - 118, CY - 110, o - 40, CY - 50, '#e0708f', 3, kk) + arrow(o + 118, CY - 110, o + 40, CY - 50, '#e0708f', 3, kk);
              // de paarse vormen benoemen: ritsmachine (helicase), afkorting klein; pijlen = ze lopen uit elkaar
              const kl = ease(sub(p, .62, .78)), xL = q.xl + 10, xR = q.xr - 10;
              pr += tag(xL - 30, CY - 120, T2('ritsmachine (helicase)', 'unzipping machine (helicase)'), C.text, 20, 'middle', kl) +
                    tag(xL - 30, CY - 100, 'CMG', C.muted, 14, 'middle', kl) + seg(xL - 10, CY - 92, xL, CY - 70, C.muted, 2, kl) +
                    arrow(xL - 40, CY - 40, xL - 110, CY - 40, C.text, 3.5, kl);
              pr += tag(xR + 30, CY + 112, T2('ritsmachine (helicase)', 'unzipping machine (helicase)'), C.text, 20, 'middle', kl) +
                    tag(xR + 30, CY + 132, 'CMG', C.muted, 14, 'middle', kl) + seg(xR + 10, CY + 92, xR, CY + 72, C.muted, 2, kl) +
                    arrow(xR + 40, CY + 40, xR + 110, CY + 40, C.text, 3.5, kl);
            }
          });
        }
        if (step === 4) pr += tag(800, 330, T2('vroege origin: grote bel · latere: kleinere bellen, die ermee versmelten', 'early origin: large bubble · later: smaller bubbles that merge with it'), C.text, 23, 'middle', sub(p, .1, .3));
        if (step === 5) {
          // twee vorken lopen naar elkaar toe; waar ze elkaar raken stopt het kopiëren en dicht ligase de laatste naad
          const ka = ease(sub(p, .02, .12)) * (1 - sub(p, .36, .44));
          const fL = Math.min(b[1].xr, XM) - 20, fR = Math.max(b[2].xl, XM) + 20;     // de twee vorken die elkaar zullen raken
          pr += tag(fL - 40, CY - 128, T2('vork', 'fork'), C.text, 20, 'middle', ka) + arrow(fL - 90, CY - 100, fL - 10, CY - 100, C.text, 3.5, ka);
          pr += tag(fR + 40, CY - 128, T2('vork', 'fork'), C.text, 20, 'middle', ka) + arrow(fR + 90, CY - 100, fR + 10, CY - 100, C.text, 3.5, ka);
          pr += tag(XM, CY - 150, T2('de vorken raken elkaar: kopiëren stopt', 'the forks meet: copying stops'), C.text, 21, 'middle', ease(sub(p, .4, .5)));
          const kg = ease(sub(p, .48, .6)) * (1 - .6 * sub(p, .8, .95)), yT = CY - G / 2 - H + 9, yB = CY + G / 2 + H - 9;   // naad op de nieuwe streng (die ligt 9 px van de matrijs)
          for (const [y, dy] of [[yT, 1], [yB, -1]]) {
            pr += prot(XM, y + dy * 21, 46, 16, C.ok, T2('ligase', 'ligase'), 15, kg);
            pr += `<g opacity="${f1(ease(sub(p, .6, .72)))}"><circle cx="${XM}" cy="${y}" r="9" fill="none" stroke="${C.ok}" stroke-width="3"/></g>`;
          }
          pr += tag(XM, CY + 150, T2('lijm-enzym (ligase) dicht de laatste naden', 'glue enzyme (ligase) seals the last nicks'), C.ok, 21, 'middle', kg);
        }
        $('rp-prot').innerHTML = pr;
        { const a = $('rp-oanchor'), on = step === 1 && p > .9;   // label naar de 3D-scène 'origins' zodra de dubbelhexameer ligt (rechtsboven de ringen, Cdt1 is dan weg)
          a.setAttribute('cx', on ? O[1] + 110 : -99); a.setAttribute('cy', on ? CY - 70 : -99); }

        /* ---------- stap 6: nucleosomen en cohesine ---------- */
        let nu = '', coh = '';
        const an2 = $('rp-nanchor');
        if (step === 6) {
          const kn = ease(sub(p, .15, .6));
          for (let x = 120, i = 0; x < 1500; x += 95, i++) {
            const y1 = CY - G / 2 - H + 7, y2 = CY + G / 2 + H - 7;
            const op = kn * clamp((kn * 16 - i * .9));
            nu += `<g opacity="${f1(clamp(op))}"><path d="${eiwitPad(x, y1 - 20, 22, 15, 5 + i % 3, .08)}" fill="${C.histone}" fill-opacity=".55" stroke="${C.histone}" stroke-width="2"/><path d="${eiwitPad(x + 47, y2 + 20, 22, 15, 8 + i % 3, .08)}" fill="${C.histone}" fill-opacity=".55" stroke="${C.histone}" stroke-width="2"/></g>`;
          }
          an2.setAttribute('cx', 690); an2.setAttribute('cy', CY - G / 2 - H - 40);
          const kc = ease(sub(p, .55, .8));
          for (const x of [450, 1110]) coh += `<g opacity="${f1(kc)}"><ellipse cx="${x}" cy="${CY}" rx="26" ry="${G / 2 + H + 30}" fill="none" stroke="#ffc247" stroke-width="5"/></g>`;
          coh += tag(1110, CY + G / 2 + H + 66, T2('cohesine', 'cohesin'), '#ffc247', 22, 'middle', kc);
          nu += tag(800, CY - 150, T2('zusterchromatide 1: oud + nieuw', 'sister chromatid 1: old + new'), C.text, 23, 'middle', ease(sub(p, 0, .15)));
          nu += tag(800, CY + 178, T2('zusterchromatide 2: nieuw + oud', 'sister chromatid 2: new + old'), C.text, 23, 'middle', ease(sub(p, 0, .15)));
        } else { an2.setAttribute('cx', -99); an2.setAttribute('cy', -99); }
        $('rp-nuc').innerHTML = nu; $('rp-coh').innerHTML = coh;
      },
    };
  },
};
