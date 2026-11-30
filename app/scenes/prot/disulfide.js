import { C, L, T2, svgOpen, cam, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { T, TL, smooth, chain, enz, tag, arrowDefs, arr, panel, lerpPts, blob } from './_b_kit.js';

/* Paneel A (x 0–1600): ketens + PDI + Ero1 in het ER-lumen · Paneel B (x 1700–3300): ER vs cytosol · Paneel C (x 3400–5000): insuline */
const SS = '#ffc247';
const EXT = Array.from({ length: 11 }, (_, i) => [150 + i * 130, 520 + 34 * Math.sin(i * 1.3)]);
const FOLD = [[520, 340], [600, 410], [720, 470], [640, 560], [700, 665], [800, 610], [900, 665], [960, 560], [880, 470], [980, 400], [1060, 340]];
const IA = 2, IC = 5, IB = 8;               // Cys A (12), Cys C (30), Cys B (58)
const PDI0 = [900, 225];
const PDI5 = [1200, 420];
const PDI4 = [1160, 215], ERO = [1330, 363];   // stap 5: PDI rechtsboven, Ero1 tegen de actieve plaats van a′ (x+100, y+92)                   // PDI tijdens isomerisatie                    // PDI-positie (omgekeerde U); actieve plaats van domein a onderaan links

const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });

export default {
  id: 'disulfide',
  title: { nl: 'Disulfidebruggen', en: 'Disulfide bonds' },
  scale: { nl: 'S–S-binding ≈ 2,05 Å · PDI ≈ 9 nm', en: 'S–S bond ≈ 2.05 Å · PDI ≈ 9 nm' },
  time: { nl: 'begint al tijdens de translatie; tot insuline de cel verlaat: ~35 min', en: 'starts during translation; until insulin leaves the cell: ~35 min' },
  org: { nl: 'mens (ER-lumen)', en: 'human (ER lumen)' },
  legend: [[C.chain, { nl: 'polypeptideketen', en: 'polypeptide chain' }], [SS, { nl: 'Cys / disulfidebrug', en: 'Cys / disulfide bond' }], [C.prot, 'PDI (a–b–b′–a′)'], [C.prot2, 'Ero1 (FAD)'], ['#5fd3e6', { nl: 'elektronen (e⁻)', en: 'electrons (e⁻)' }]],
  simplified: {
    nl: 'De keten is een schets en het residu-nummer (Cys 12, 30, 58) is fictief. PDI is getekend als vier bolletjes (domeinen a, b, b′, a′), de echte structuur is een U-vorm van vier thioredoxinedomeinen. Elektronen zijn als deeltjes getekend; in werkelijkheid gebeurt de overdracht via thiol-disulfide-uitwisseling (thiolaat-aanval). Naast Ero1 kunnen ook andere routes PDI heroxideren (bv. peroxiredoxine 4).',
    en: 'The chain is a sketch and the residue numbers (Cys 12, 30, 58) are fictitious. PDI is drawn as four balls (domains a, b, b′, a′); the real structure is a U shape of four thioredoxin domains. Electrons are drawn as particles; in reality transfer happens by thiol–disulfide exchange (thiolate attack). Besides Ero1, other routes can reoxidise PDI (e.g. peroxiredoxin 4).' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: '#8fb3e8', t: { nl: 'ER-lumen (oxiderend)', en: 'ER lumen (oxidising)' }, m: ['ER-lumen: oxiderend', 'ER lumen: oxidising', 'neemt elektronen weg', 'takes electrons away', 'PDI + Ero1 aanwezig', 'PDI + Ero1 present', '→ disulfidebruggen vormen', '→ disulfide bonds form'],
      d: { nl: 'De binnenkant van het ER, een netwerk van membranen in de cel. Hier worden elektronen weggenomen, zodat zwavelbruggen kunnen ontstaan.', en: 'The inside of the ER, a network of membranes in the cell. Here electrons are taken away, so sulfur bridges can form.' },
      p: { nl: 'Oxiderend compartiment met PDI en Ero1; hier vormen secretorische en membraaneiwitten hun disulfidebindingen.', en: 'Oxidising compartment containing PDI and Ero1; here secretory and membrane proteins form their disulfide bonds.' } },
    { c: '#5fd3e6', t: { nl: 'cytosol: reducerend', en: 'cytosol: reducing' }, m: ['geeft elektronen terug', 'gives electrons back', 'glutathion en thioredoxine', 'glutathione and thioredoxin', 'houden Cys als –SH', 'keep Cys as –SH'],
      d: { nl: 'Het celvocht buiten het ER. Hier krijgen de zwavelgroepen elektronen terug, dus ontstaan er meestal geen bruggen.', en: 'The cell fluid outside the ER. Here the sulfur groups get electrons back, so bridges usually do not form.' },
      p: { nl: 'Reducerend milieu: het glutathion- en thioredoxinesysteem houdt cysteïnes in de thiolvorm.', en: 'Reducing environment: the glutathione and thioredoxin systems keep cysteines in the thiol form.' } },
    { c: C.chain, t: { nl: 'polypeptideketen', en: 'polypeptide chain' }, m: ['ver uit elkaar in de sequentie (46 residuen)', 'far apart in the sequence (46 residues)'], d: { nl: 'De groene draad: een eiwitketen die aan het vouwen is. Door het vouwen komen verre stukken naast elkaar.', en: 'The green strand: a protein chain that is folding. Folding brings distant parts next to each other.' },
      p: { nl: 'Vouwend polypeptide; de tertiaire vouwing brengt cysteïnes die ver uiteen liggen in de sequentie ruimtelijk samen.', en: 'Folding polypeptide; tertiary folding brings cysteines that are far apart in sequence close together in space.' } },
    { c: SS, t: 'Cys', m: ['Cys 12', 'Cys 58', 'Cys 30'], d: { nl: 'Cysteïne: een bouwsteen met een zwavelgroep. De nummers zeggen waar hij in de keten zit (hier verzonnen getallen).', en: 'Cysteine: a building block with a sulfur group. The numbers say where it sits in the chain (made-up numbers here).' },
      p: { nl: 'Cysteïneresiduen; de residunummers in de figuur zijn fictief.', en: 'Cysteine residues; the residue numbers in the figure are fictitious.' } },
    { c: '#fff', t: '–SH', m: ['SH', 'SH SH'], d: { nl: 'De zwavelgroep van cysteïne, nog zonder brug.', en: 'The sulfur group of cysteine, not yet in a bridge.' },
      p: { nl: 'Vrije thiolgroep (gereduceerde toestand).', en: 'Free thiol group (reduced state).' } },
    { c: SS, t: 'S–S', m: ['Cys–SH + HS–Cys', '↓ oxidatie', '↓ oxidation', 'Cys–S–S–Cys'], d: { nl: 'De zwavelbrug (disulfidebrug): twee zwavels die stevig aan elkaar vastzitten en het eiwit zo verstevigen.', en: 'The sulfur bridge (disulfide bond): two sulfurs firmly joined, which strengthens the protein.' },
      p: { nl: 'Covalente disulfidebinding (≈ 2,05 Å), gevormd door oxidatie van twee thiolen.', en: 'Covalent disulfide bond (≈ 2.05 Å), formed by oxidation of two thiols.' } },
    { c: '#5fd3e6', t: 'e⁻', m: ['+ 2 H⁺ + 2 e⁻', 'de elektronen moeten ergens heen', 'the electrons have to go somewhere', '→ naar een acceptor', '→ to an acceptor'], d: { nl: 'Elektronen: heel kleine deeltjes die weg moeten om een zwavelbrug te maken. Een ander molecuul moet ze opnemen.', en: 'Electrons: tiny particles that must be removed to make a sulfur bridge. Another molecule has to take them up.' },
      p: { nl: 'Per disulfide komen 2 elektronen (en 2 H⁺) vrij; ze worden via thiol-disulfide-uitwisseling aan een acceptor overgedragen.', en: 'Each disulfide releases 2 electrons (and 2 H⁺); they are passed to an acceptor by thiol–disulfide exchange.' } },
    { c: C.prot, t: 'PDI', m: ['a', 'b', 'b′', 'a′', 'PDI geoxideerd (S–S)', 'PDI oxidised (S–S)', 'PDI gereduceerd (2 –SH)', 'PDI reduced (2 –SH)', 'PDI weer geoxideerd → klaar voor de volgende ronde', 'PDI oxidised again → ready for the next round'],
      d: { nl: 'Een helper-enzym in het ER met vier delen (a, b, b′, a′). Het geeft zijn eigen zwavelbrug door aan het eiwit en is daarna ‘leeg’.', en: 'A helper enzyme in the ER with four parts (a, b, b′, a′). It passes its own sulfur bridge to the protein and is then ‘empty’.' },
      p: { nl: 'Proteïnedisulfide-isomerase: vier thioredoxinedomeinen (a–b–b′–a′); oxideert substraten en wordt daarbij zelf gereduceerd.', en: 'Protein disulfide isomerase: four thioredoxin domains (a–b–b′–a′); oxidises substrates and is itself reduced in the process.' } },
    { c: '#c9b8ff', t: { nl: 'actieve plek', en: 'active site' }, m: ['(CGHC)'], d: { nl: 'De plek waar de helper zijn zwavelbrug doorgeeft. Er zitten twee cysteïnes (C) in.', en: 'The spot where the helper hands over its sulfur bridge. It contains two cysteines (C).' },
      p: { nl: 'CGHC-motief in de katalytische a- en a′-domeinen; de twee cysteïnes wisselen tussen disulfide- en dithioltoestand.', en: 'CGHC motif in the catalytic a and a′ domains; the two cysteines switch between disulfide and dithiol states.' } },
    { c: C.prot2, t: 'Ero1', m: ['FAD', 'O₂ → H₂O₂'], d: { nl: 'Een tweede enzym dat de helper weer oplaadt: het neemt de elektronen over en geeft ze aan zuurstof.', en: 'A second enzyme that recharges the helper: it takes over the electrons and passes them to oxygen.' },
      p: { nl: 'FAD-afhankelijke oxidase; heroxideert PDI en draagt de elektronen over op O₂, waarbij H₂O₂ ontstaat.', en: 'FAD-dependent oxidase; reoxidises PDI and transfers the electrons to O₂, producing H₂O₂.' } },
    { c: C.danger, t: { nl: 'fout', en: 'wrong' }, d: { nl: 'Een brug tussen de verkeerde cysteïnes (12 en 30). De helper breekt die en helpt de juiste brug te vormen.', en: 'A bridge between the wrong cysteines (12 and 30). The helper breaks it and helps the right bridge form.' },
      p: { nl: 'Niet-natieve disulfide; PDI herschikt die via isomerisatie tot de natieve paring.', en: 'Non-native disulfide; PDI rearranges it by isomerisation into the native pairing.' } },
    { c: SS, t: { nl: 'gemengde disulfide (PDI–substraat)', en: 'mixed disulfide (PDI–substrate)' }, d: { nl: 'De stippellijn: even zit de helper met een zwavelbrug vast aan het eiwit, terwijl hij de foute brug verlegt.', en: 'The dotted line: for a moment the helper is joined to the protein by a sulfur bridge while it moves the wrong bridge.' },
      p: { nl: 'Covalent tussenproduct van de isomerisatie: een disulfide tussen een cysteïne van PDI en een van het substraat.', en: 'Covalent intermediate of isomerisation: a disulfide between a cysteine of PDI and one of the substrate.' } },
    { c: C.text, t: { nl: 'Insuline (mens)', en: 'Insulin (human)' }, m: ['uit één proinsulineketen; C-peptide later weggeknipt', 'from one proinsulin chain; C-peptide cut out later'], d: { nl: 'Het hormoon insuline: twee ketens die door zwavelbruggen bij elkaar blijven. Ze komen uit één lange keten waaruit een middenstuk wordt geknipt.', en: 'The hormone insulin: two chains held together by sulfur bridges. They come from one long chain from which a middle piece is cut out.' },
      p: { nl: 'Insuline ontstaat uit proinsuline; na vorming van de disulfiden wordt het C-peptide verwijderd.', en: 'Insulin arises from proinsulin; after the disulfides have formed, the C-peptide is removed.' } },
    { c: C.chain, t: { nl: 'A-keten (21 aa)', en: 'A chain (21 aa)' }, d: { nl: 'De korte keten van insuline: 21 bouwstenen.', en: 'The short chain of insulin: 21 building blocks.' },
      p: { nl: 'A-keten van insuline, 21 aminozuren, met cysteïnes op A6, A7, A11 en A20.', en: 'Insulin A chain, 21 amino acids, with cysteines at A6, A7, A11 and A20.' } },
    { c: '#4fae3f', t: { nl: 'B-keten (30 aa)', en: 'B chain (30 aa)' }, d: { nl: 'De lange keten van insuline: 30 bouwstenen.', en: 'The long chain of insulin: 30 building blocks.' },
      p: { nl: 'B-keten van insuline, 30 aminozuren, met cysteïnes op B7 en B19.', en: 'Insulin B chain, 30 amino acids, with cysteines at B7 and B19.' } },
    { c: SS, t: { nl: 'zwavelbruggen van insuline', en: 'disulfide bonds of insulin' }, m: ['A6–A11', 'A7–B7', 'A20–B19'], d: { nl: 'De drie gele bruggen. Eén zit binnen de korte keten, twee verbinden de twee ketens.', en: 'The three yellow bridges. One lies within the short chain, two join the two chains.' },
      p: { nl: 'Eén intraketen-disulfide (A6–A11) en twee interketen-disulfiden (A7–B7, A20–B19).', en: 'One intrachain disulfide (A6–A11) and two interchain disulfides (A7–B7, A20–B19).' } },
  ],
  steps: [
    ST(7000, cam(800, 480, 1600), 'Twee cysteïnes, ver uit elkaar', 'Two cysteines, far apart',
      'In de volgorde liggen Cys 12 en Cys 58 ver uit elkaar. Elk heeft een zwavelgroep (–SH).',
      'In the order, Cys 12 and Cys 58 lie far apart. Each has a sulfur group (–SH).'),
    ST(7000, cam(800, 500, 1100), 'De vouwing brengt ze samen', 'Folding brings them together',
      'Door de vouwing komen de twee cysteïnes naast elkaar te liggen: nu kan een brug ontstaan.',
      'Folding places the two cysteines next to each other: now a disulfide bond can form.'),
    ST(8000, cam(960, 470, 1300), 'De brug ontstaat', 'The disulfide bond forms',
      'De twee zwavels koppelen tot een sterke brug (disulfidebrug). Daarvoor moeten 2 elektronen weg.',
      'The two sulfurs link into a strong disulfide bond (S–S). For that, 2 electrons must be removed.'),
    ST(8500, cam(850, 400, 1150), 'Een helper geeft de brug door', 'A helper hands over the bond',
      'Het enzym PDI heeft zelf een zwavelbrug en geeft die door aan het eiwit dat vouwt.',
      'The enzyme PDI has a disulfide bond of its own and passes it on to the folding protein.'),
    ST(8500, cam(1080, 330, 1150), 'De helper wordt opgeladen', 'The helper is recharged',
      'PDI is nu ‘leeg’. Een ander enzym neemt de elektronen over en geeft ze aan zuurstof.',
      'PDI is now ‘empty’. Another enzyme takes the electrons and passes them to oxygen.'),
    ST(9000, cam(960, 500, 1150), 'Een foute brug herstellen', 'Fixing a wrong bond',
      'Soms koppelen de verkeerde cysteïnes (12–30). PDI breekt die brug en helpt de juiste (12–58) te vormen.',
      'Sometimes the wrong cysteines link (12–30). PDI breaks that bond and helps the right one (12–58) form.'),
    ST(8500, cam(2500, 470, 1510), 'Waarom in het ER?', 'Why in the ER?',
      'In het ER kunnen zwavelbruggen ontstaan. In de celvloeistof lukt dat meestal niet: daar blijft –SH.',
      'Disulfide bonds can form in the ER. In the cell fluid they usually cannot: there the –SH stays.'),
    ST(8500, cam(4150, 470, 1800), 'Voorbeeld: insuline', 'Example: insulin',
      'Insuline heeft 3 zwavelbruggen. Zulke bruggen verstevigen vooral eiwitten die de cel verlaten.',
      'Insulin has 3 disulfide bonds. Such bonds mainly strengthen proteins that leave the cell.'),
  ],
  svg() {
    // insuline (paneel C): A-keten 21 aa, B-keten 30 aa
    const ax = i => 3560 + i * 44, bx = i => 3470 + i * 44, AY = 400, BY = 600;
    let ins = '';
    ins += `<path d="M${ax(1)},${AY} H${ax(21)}" stroke="${C.chain}" stroke-width="6"/><path d="M${bx(1)},${BY} H${bx(30)}" stroke="#4fae3f" stroke-width="6"/>`;
    const cysA = [6, 7, 11, 20], cysB = [7, 19];
    for (let i = 1; i <= 21; i++) ins += `<circle cx="${ax(i)}" cy="${AY}" r="${cysA.includes(i) ? 17 : 12}" fill="${cysA.includes(i) ? SS : C.chain}" stroke="#0a1224" stroke-width="2"/>`;
    for (let i = 1; i <= 30; i++) ins += `<circle cx="${bx(i)}" cy="${BY}" r="${cysB.includes(i) ? 17 : 12}" fill="${cysB.includes(i) ? SS : '#4fae3f'}" stroke="#0a1224" stroke-width="2"/>`;
    // bruggen: A6–A11 (intra), A7–B7, A20–B19 (inter)
    ins += `<path d="M${ax(6)},${AY - 17} C${ax(6)},${AY - 90} ${ax(11)},${AY - 90} ${ax(11)},${AY - 17}" stroke="${SS}" stroke-width="6" fill="none"/>`;
    ins += `<line x1="${ax(7)}" y1="${AY + 17}" x2="${bx(7)}" y2="${BY - 17}" stroke="${SS}" stroke-width="6"/><line x1="${ax(20)}" y1="${AY + 17}" x2="${bx(19)}" y2="${BY - 17}" stroke="${SS}" stroke-width="6"/>`;
    ins += T((ax(6) + ax(11)) / 2, AY - 100, 'A6–A11', { size: 26, col: SS, w: 700 }) + T((ax(7) + bx(7)) / 2 - 76, 512, 'A7–B7', { size: 26, col: SS, w: 700 }) + T((ax(20) + bx(19)) / 2 + 90, 512, 'A20–B19', { size: 26, col: SS, w: 700 });
    ins += T(ax(1) - 30, AY + 9, T2('A-keten (21 aa)', 'A chain (21 aa)'), { size: 26, col: C.chain, anchor: 'end' }) + T(bx(1) - 30, BY + 9, T2('B-keten (30 aa)', 'B chain (30 aa)'), { size: 26, col: '#4fae3f', anchor: 'end' });
    ins += T(4200, 250, T2('Insuline (mens)', 'Insulin (human)'), { size: 36, w: 800 });
    ins += T(4200, 730, T2('uit één proinsulineketen; C-peptide later weggeknipt', 'from one proinsulin chain; C-peptide cut out later'), { size: 27, col: '#c9d2e4', w: 500 });

    // paneel B: twee compartimenten
    let cmp = panel(1760, 170, 700, 580, { col: C.mem, fill: 'rgba(201,165,116,.08)' }) + panel(2540, 170, 700, 580, { col: '#5fd3e6', fill: 'rgba(95,211,230,.06)' });
    cmp += T(2110, 225, T2('ER-lumen: oxiderend', 'ER lumen: oxidising'), { size: 28, col: '#8fb3e8', w: 800 }) + T(2890, 225, T2('cytosol: reducerend', 'cytosol: reducing'), { size: 28, col: '#5fd3e6', w: 800 });
    cmp += T(2110, 275, T2('neemt elektronen weg', 'takes electrons away'), { size: 24, w: 700 }) + T(2890, 275, T2('geeft elektronen terug', 'gives electrons back'), { size: 24, w: 700 });
    cmp += TL(2110, 640, [T2('PDI + Ero1 aanwezig', 'PDI + Ero1 present'), T2('→ disulfidebruggen vormen', '→ disulfide bonds form')], { size: 22, col: C.text });
    cmp += TL(2890, 640, [T2('glutathion en thioredoxine', 'glutathione and thioredoxin'), T2('houden Cys als –SH', 'keep Cys as –SH')], { size: 22, col: C.text });
    return svgOpen(arrowDefs('ds', { m: C.muted, e: '#5fd3e6' })) + `
    <rect x="0" y="80" width="1600" height="760" rx="30" fill="rgba(201,165,116,.05)"/>
    ${T(40, 130, T2('ER-lumen (oxiderend)', 'ER lumen (oxidising)'), { size: 22, col: '#8fb3e8', anchor: 'start' })}
    <g data-node="tertiair" data-color="${C.chain}" data-label="${T2('Tertiaire structuur', 'Tertiary structure')}"><g id="ds-chain"></g><circle id="ds-chainA" data-anchor="tertiair" r="1" fill="none"/></g>
    <g id="ds-bond"></g>
    <g id="ds-pdi"></g>
    <g id="ds-ero"></g>
    <g id="ds-el"></g>
    <g id="ds-lbl"></g>
    <g id="ds-cmp">${cmp}</g>
    <g id="ds-cmpdyn"></g>
    <g data-node="golgi" data-color="${C.mem}" data-label="${T2('→ Golgi & secretie', '→ Golgi & secretion')}">${ins}<circle data-anchor="golgi" cx="4200" cy="215" r="1" fill="none"/></g>
    <g data-node="glyco" data-color="#00A651" data-label="${T2('Ook in het ER: N-glycosylatie', 'Also in the ER: N-glycosylation')}"><rect x="1760" y="170" width="700" height="580" fill="transparent"/><circle data-anchor="glyco" cx="2110" cy="165" r="1" fill="none"/></g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    const cys = (x, y, lab, sh, op = 1) => `<g opacity="${f1(op)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="24" fill="${SS}" stroke="#0a1224" stroke-width="2"/>` + T(x, y + 6, 'Cys', { size: 17, col: '#0a1224', halo: false, w: 800 }) +
      (lab ? T(x, y - 36, lab, { size: 23, col: SS }) : '') + (sh ? T(x + (sh === 'L' ? -48 : 48), y + 34, '–SH', { size: 20, col: '#fff', w: 700 }) : '') + '</g>';
    const pdiAt = (x, y, ox, op = 1, lab = true, rot = 0, piv = [x, y], noSHr = false) => {
      // omgekeerde U: a linksonder, b linksboven, b′ rechtsboven, a′ rechtsonder; actieve plaatsen onderaan a en a′
      // rot (graden) draait de vorm rond piv; de labels blijven rechtop op de gedraaide plaats
      const ra = rot * Math.PI / 180, R = (px, py) => [piv[0] + (px - piv[0]) * Math.cos(ra) - (py - piv[1]) * Math.sin(ra), piv[1] + (px - piv[0]) * Math.sin(ra) + (py - piv[1]) * Math.cos(ra)];
      let s = `<g opacity="${f1(op)}"><g transform="rotate(${f1(rot)} ${f1(piv[0])} ${f1(piv[1])})">`;
      [[-100, 40, 'a'], [-60, -50, 'b'], [60, -50, 'b′'], [100, 40, 'a′']].forEach(([dx, dy, l]) => s += `${blob(x + dx, y + dy, 56, 46, { fill: C.prot, stroke: C.prot, sw: 3, seed: 104 + dx, extra: ' fill-opacity=".32"' })}` + T(x + dx, y + dy + 5, l, { size: 14, col: '#d9ccff', op: .7 }));   // domeinnamen klein: het gaat om de actieve plekken
      for (const dx of [-100, 100]) {
        const ay = y + 92;
        if (ox) s += `<circle cx="${x + dx - 12}" cy="${ay}" r="8" fill="${SS}"/><circle cx="${x + dx + 12}" cy="${ay}" r="8" fill="${SS}"/><line x1="${x + dx - 4}" y1="${ay}" x2="${x + dx + 4}" y2="${ay}" stroke="${SS}" stroke-width="4"/>`;
        else s += `<circle cx="${x + dx - 14}" cy="${ay}" r="8" fill="${SS}"/><circle cx="${x + dx + 14}" cy="${ay}" r="8" fill="${SS}"/>` + (Math.abs(rot) > 2 || (noSHr && dx > 0) ? '' : T(x + dx, ay + 30, 'SH SH', { size: 14, col: '#fff' }));   // gekanteld (op de keten): geen kleine tekst over het Cys-paar
      }
      s += '</g>';
      if (lab) { const L1 = R(x, y - 110), L2 = Math.abs(rot) > 2 ? [piv[0] - 130, piv[1] - 70] : R(x - 140, y + 92);   // gekanteld: label links boven de keten
        s += T(L1[0], L1[1], 'PDI', { size: 26, col: '#c9b8ff', w: 800 }) + T(L2[0], L2[1], T2('actieve plek', 'active site'), { size: 18, col: '#c9b8ff', w: 700, anchor: 'end' }) + T(L2[0], L2[1] + 20, '(CGHC)', { size: 14, col: '#c9b8ff', font: 'JetBrains Mono', anchor: 'end', op: .75 }); }
      return s + '</g>';
    };
    const eDot = (x, y, op = 1) => op > .01 ? `<g opacity="${f1(op)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="#5fd3e6"/>` + T(x, y + 6, 'e⁻', { size: 15, col: '#071022', halo: false, w: 800 }) + '</g>' : '';

    return {
      update(t, s) {
        const { step, p } = s;
        /* keten */
        const fk = step === 0 ? 0 : step === 1 ? ease(sub(p, .1, .8)) : 1;
        const pts = lerpPts(EXT, FOLD, fk);
        let cs = chain(pts, { w: 9 });
        const A = pts[IA], B = pts[IB], Cc = pts[IC];
        // brug-toestand
        let bondAB = 0, bondAC = 0, showC = step >= 5 ? 1 : 0;
        if (step === 2) bondAB = 0;
        if (step === 3) bondAB = ease(sub(p, .45, .7));
        if (step === 4) bondAB = 1;
        if (step === 5) { bondAC = 1 - ease(sub(p, .25, .45)); bondAB = ease(sub(p, .6, .8)); }
        cs += cys(A[0], A[1], step <= 1 || step === 5 ? 'Cys 12' : '', bondAB < .5 && bondAC < .5 ? 'L' : '');
        cs += cys(B[0], B[1], step <= 1 || step === 5 ? 'Cys 58' : '', bondAB < .5 ? 'R' : '');
        if (showC) cs += cys(Cc[0], Cc[1], 'Cys 30', bondAC < .5 ? 'R' : '', 1);
        $('ds-chain').innerHTML = cs;
        // label-pil links naast de keten (weg van de cysteïnes, de brug en PDI)
        const anc = [pts[1][0] - 80, pts[1][1] + 50 + 70 * (1 - fk)];
        $('ds-chainA').setAttribute('cx', f1(anc[0])); $('ds-chainA').setAttribute('cy', f1(anc[1]));
        let bd = '';
        if (bondAB > .01) bd += `<line x1="${f1(A[0] + 24)}" y1="${f1(A[1])}" x2="${f1(B[0] - 24)}" y2="${f1(B[1])}" stroke="${SS}" stroke-width="10" opacity="${f1(bondAB)}"/>` + T((A[0] + B[0]) / 2, A[1] + (step === 3 || step === 4 ? 44 : -16), 'S–S', { size: 22, col: SS, w: 800, op: bondAB });   // stap 4–5: onder de brug, want PDI ligt erop
        if (bondAC > .01) bd += `<line x1="${f1(A[0] + 10)}" y1="${f1(A[1] + 22)}" x2="${f1(Cc[0] - 10)}" y2="${f1(Cc[1] - 22)}" stroke="${C.danger}" stroke-width="10" opacity="${f1(bondAC)}"/>` + T((A[0] + Cc[0]) / 2 - 50, (A[1] + Cc[1]) / 2, T2('fout', 'wrong'), { size: 20, col: C.danger, w: 800, op: bondAC });
        $('ds-bond').innerHTML = bd;

        /* PDI */
        let pd = '';
        /* stap 4: PDI legt de actieve plaats van domein a op het Cys–Cys-paar (gekanteld, zodat a′ vrij boven de keten blijft);
           op het einde komt het net los. Stap 5: PDI gaat naar rechtsboven, waar Ero1 tegen de actieve plaats van a′ komt. */
        const PIV = [(A[0] + B[0]) / 2, A[1] - 32];                     // waar de actieve plaats van a op het paar ligt
        if (step === 3) { const k = ease(sub(p, 0, .35)), up = 26 * ease(sub(p, .85, 1)); pd += pdiAt(lerp(1300, PIV[0] + 100, k), lerp(120, PIV[1] - 92 - up, k), p < .55, 1, true, -30 * k, [lerp(1300, PIV[0], k), lerp(212, PIV[1] - up, k)]); }
        if (step === 4) { const k = ease(sub(p, 0, .22)), x = lerp(PIV[0] + 100, PDI4[0], k), y = lerp(PIV[1] - 118, PDI4[1], k);
          pd += pdiAt(x, y, p > .6, 1, true, -30 * (1 - k), [lerp(PIV[0], PDI4[0] - 100, k), lerp(PIV[1] - 26, PDI4[1] + 92, k)], true); }   // a′: geen 'SH SH' onder Ero1
        if (step === 5) { const k = ease(sub(p, 0, .25)), out = ease(sub(p, .85, 1)); pd += pdiAt(lerp(1500, PDI5[0], k) + 300 * out, lerp(200, PDI5[1], k), false, 1 - out); }
        $('ds-pdi').innerHTML = pd;
        if (step === 5) {
          const mix = sub(p, .3, .45) * (1 - sub(p, .7, .8));
          $('ds-pdi').innerHTML += mix > .01 ? `<line x1="${f1(Cc[0] + 24)}" y1="${f1(Cc[1])}" x2="${PDI5[0] - 114}" y2="${PDI5[1] + 92}" stroke="${SS}" stroke-width="6" stroke-dasharray="8 5" opacity="${f1(mix)}"/>` + T(PDI5[0] - 40, PDI5[1] + 190, T2('gemengde disulfide (PDI–substraat)', 'mixed disulfide (PDI–substrate)'), { size: 18, col: SS, op: mix, anchor: 'start' }) : '';
        }
        /* Ero1 */
        let er = '';
        if (step === 4) {
          /* Ero1 ligt tegen de actieve plaats van a′; O₂ → H₂O₂ gebeurt aan zijn FAD */
          const k = ease(sub(p, .1, .3)), ex = lerp(1560, ERO[0], k);
          er += enz(ex, ERO[1], 110, 60, 'Ero1', { col: C.prot2, fs: 26, fillOp: .45, op: k, dy: -8 }) + tag(ex, ERO[1] + 38, 'FAD', '#ffe08a', { fs: 15, op: k });
          const ko = sub(p, .8, .95);
          er += `<path d="M${ERO[0]},${ERO[1] + 54} v34" stroke="#9cc0ff" stroke-width="3" opacity="${f1(ko)}"/>` + T(ERO[0], ERO[1] + 116, 'O₂ → H₂O₂', { size: 24, font: 'JetBrains Mono', w: 700, col: '#9cc0ff', op: ko });
        }
        $('ds-ero').innerHTML = er;
        /* elektronen */
        let e = '';
        if (step === 2) {
          const k = ease(sub(p, .3, .8));
          const mx = (A[0] + B[0]) / 2;
          e += eDot(mx - 30, A[1] + 30 + 160 * k, sub(p, .25, .35)) + eDot(mx + 30, A[1] + 30 + 160 * k, sub(p, .25, .35));
        }
        if (step === 3) { const k = ease(sub(p, .45, .7)); const tx = PIV[0], ty = PIV[1] - 6; e += eDot(lerp((A[0] + B[0]) / 2 - 20, tx - 14, k), lerp(A[1], ty, k), sub(p, .4, .45) * (1 - sub(p, .75, .8))) + eDot(lerp((A[0] + B[0]) / 2 + 20, tx + 14, k), lerp(A[1], ty, k), sub(p, .4, .45) * (1 - sub(p, .75, .8))); }
        if (step === 4) {
          /* van de actieve plaats van a, via a′, naar het FAD van Ero1 en dan naar O₂ */
          const k1 = ease(sub(p, .3, .6)), k2 = ease(sub(p, .6, .85)), a0 = [PDI4[0] - 100, PDI4[1] + 92], a1 = [PDI4[0] + 100, PDI4[1] + 92], fad = [ERO[0], ERO[1] + 38];
          const x = k2 > 0 ? lerp(fad[0], ERO[0], k2) : k1 < .5 ? lerp(a0[0], a1[0], k1 * 2) : lerp(a1[0], fad[0], k1 * 2 - 1);
          const y = k2 > 0 ? lerp(fad[1], ERO[1] + 116, k2) : k1 < .5 ? lerp(a0[1], a1[1], k1 * 2) : lerp(a1[1], fad[1], k1 * 2 - 1);
          const op = sub(p, .28, .32) * (1 - sub(p, .85, .9));
          e += eDot(x - 16, y, op) + eDot(x + 16, y, op);
        }
        $('ds-el').innerHTML = e;   // niet ds-e: dat is de pijlpunt-marker van arrowDefs
        /* labels */
        let lb = '';
        if (step === 0) lb += T(800, 700, T2('ver uit elkaar in de sequentie (46 residuen)', 'far apart in the sequence (46 residues)'), { size: 22, col: C.muted, op: sub(p, .3, .5) });
        if (step === 2) {
          const k = sub(p, 0, .2);
          lb += panel(1080, 240, 480, 330, { op: k, col: SS });
          lb += T(1320, 300, 'Cys–SH + HS–Cys', { size: 24, font: 'JetBrains Mono', w: 700, op: k });
          lb += T(1320, 350, '↓  ' + T2('oxidatie', 'oxidation'), { size: 22, col: SS, op: k });
          lb += T(1320, 400, 'Cys–S–S–Cys', { size: 26, font: 'JetBrains Mono', w: 800, col: SS, op: k });
          lb += T(1320, 445, '+ 2 H⁺ + 2 e⁻', { size: 24, font: 'JetBrains Mono', w: 700, col: '#5fd3e6', op: k });
          lb += T(1320, 510, T2('de elektronen moeten ergens heen', 'the electrons have to go somewhere'), { size: 19, col: '#c9d2e4', w: 500, op: k });
          /* vage acceptorvorm waar de elektronen heen gaan (in de volgende stap is dat PDI) */
          const ka = sub(p, .55, .75);
          if (ka > .01) lb += `<g opacity="${f1(.6 * ka)}">${blob((A[0] + B[0]) / 2, A[1] + 236, 130, 36, { fill: 'rgba(155,123,255,.12)', stroke: C.prot, sw: 2.5, seed: 7, extra: ' stroke-dasharray="8 6"' })}</g>`;
          lb += T((A[0] + B[0]) / 2, A[1] + 243, T2('→ naar een acceptor', '→ to an acceptor'), { size: 20, col: '#5fd3e6', op: sub(p, .6, .8) });
        }
        if (step === 3) lb += T(1080, 480, p < .55 ? T2('PDI geoxideerd (S–S)', 'PDI oxidised (S–S)') : T2('PDI gereduceerd (2 –SH)', 'PDI reduced (2 –SH)'), { size: 20, col: '#c9b8ff', anchor: 'start', op: sub(p, .3, .45) });
        if (step === 4) lb += T(1250, 600, p > .6 ? T2('PDI weer geoxideerd → klaar voor de volgende ronde', 'PDI oxidised again → ready for the next round') : '', { size: 20, col: '#c9b8ff' });
        $('ds-lbl').innerHTML = lb;
        /* paneel B: dynamisch (ketens met/zonder brug) */
        let cd = '';
        const kb = step === 6 ? ease(sub(p, .2, .6)) : step > 6 ? 1 : 0;
        const mini = (x, y, bonded) => chain([[x - 150, y + 20], [x - 80, y - 40], [x, y + 30], [x + 80, y - 40], [x + 150, y + 20]], { w: 7 }) +
          `<circle cx="${x - 80}" cy="${y - 40}" r="16" fill="${SS}"/><circle cx="${x + 80}" cy="${y - 40}" r="16" fill="${SS}"/>` +
          (bonded ? `<line x1="${x - 64}" y1="${y - 40}" x2="${x + 64}" y2="${y - 40}" stroke="${SS}" stroke-width="8" opacity="${f1(kb)}"/>` + T(x, y - 56, 'S–S', { size: 22, col: SS, w: 800, op: kb })
            : T(x - 80, y - 66, 'SH', { size: 18, col: '#fff' }) + T(x + 80, y - 66, 'SH', { size: 18, col: '#fff' }));
        cd += mini(2110, 460, true) + mini(2890, 460, false);
        $('ds-cmpdyn').innerHTML = cd;
      },
    };
  },
};
