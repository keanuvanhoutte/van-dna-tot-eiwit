import { C, T2, svgOpen, cam, FULL, f1, lerp } from '../../kit.js';
import { T, K, track, hot, bilayer, nucEnv, dna, mrna, cort, gr, grBound as grB, hsp90, anchor, CORTC, HSPC, NLSC } from './_sig1.js';
import { eiwit, polII } from '../../bio.js';
const grBound = (x, side, op) => grB(x, side, DY, op);

/* Zijpad: cortisol → glucocorticoïdreceptor (GR, NR3C1) → kern → GRE.
 * Membraan y 200–264, cytosol tot 584, kernenvelop y 600 (porie x 900), DNA y 810. Alles volgt g = stap + p. */
const MY = 200, MH = 64, NY = 560, PORE = 780, DY = 810;
const GX = 700, GY = 430, SC = 1.5;             // GR in rust (oorsprong van gr(); LBD op GX + 45)
const H1 = 925, H2 = 1075;                      // halve plaatsen van het GRE
const P23C = '#f2d16d', FKBPC = '#f29e6d', COAC = '#d98cf0';
const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });

function importin(x, y, op = 1, rot = 0, sc = 1) {
  if (op <= .01) return '';
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f1(sc)})" opacity="${f1(op)}"><path d="M-56,-26 a48,48 0 1,0 0,52 a34,34 0 1,1 0,-52" fill="${C.prot2}" opacity=".9"/>` +
    `<rect x="-30" y="-20" width="34" height="40" rx="11" fill="${C.prot3}" stroke="#b9a6ff" stroke-width="1.5"/>` +
    `<text x="-13" y="7" font-size="18" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="700">α</text>` +
    `<text x="-76" y="7" font-size="20" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="700">β</text></g>`;
}

export default {
  id: 'steroid',
  title: { nl: 'Kernreceptor (cortisol)', en: 'Nuclear receptor (cortisol)' },
  scale: { nl: 'GR ≈ 86 kDa (777 aa); beeld ≈ 100 nm (niet op schaal)', en: 'GR ≈ 86 kDa (777 aa); view ≈ 100 nm (not to scale)' },
  time: { nl: 'kernimport binnen minuten; doelgenen na minuten tot uren', en: 'nuclear import within minutes; target genes after minutes to hours' },
  org: { nl: 'mens (GR komt in bijna alle celtypes voor)', en: 'human (GR is present in almost all cell types)' },
  legend: [[CORTC, 'cortisol'], [C.prot, { nl: 'glucocorticoïdreceptor (GR)', en: 'glucocorticoid receptor (GR)' }], [HSPC, 'Hsp90'], [P23C, 'p23'], [FKBPC, 'FKBP51'],
    [NLSC, { nl: 'kernlokalisatiesignaal (NLS)', en: 'nuclear localisation signal (NLS)' }], [C.prot2, { nl: 'importine α/β', en: 'importin α/β' }], [COAC, { nl: 'co-activatoren', en: 'co-activators' }],
    [C.mem, { nl: 'lipidendubbellaag', en: 'lipid bilayer' }], [C.dna, 'DNA'], [C.rna, 'mRNA']],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">3D: DNA-bindend domein van GR op een GRE, PDB <a href="https://www.rcsb.org/structure/1R4R" target="_blank" rel="noopener">1R4R</a> (rat-GR, dat in dit domein nagenoeg gelijk is aan het menselijke).</p>',
    en: '<p style="font-size:13px;color:#93a0bb">3D: GR DNA-binding domain on a GRE, PDB <a href="https://www.rcsb.org/structure/1R4R" target="_blank" rel="noopener">1R4R</a> (rat GR, nearly identical to human in this domain).</p>' },
  simplified: {
    nl: 'GR is getekend als drie blokjes: een ongeordend N-terminaal domein, het DNA-bindend domein (twee zinkvingers) en het ligandbindend domein. Het chaperonecomplex telt in werkelijkheid meer onderdelen (o.a. Hsp70 tijdens het opbouwen); volgens nieuwere gegevens blijft Hsp90 soms nog gebonden tijdens het transport naar de kern (FKBP51 wordt dan vervangen door FKBP52). De tweede GR van het dimeer komt uit een ander complex en gaat langs een andere kernporie naar binnen. GR kan genen ook remmen (bv. door NF-κB en AP-1 te binden); dat is weggelaten. Niet op schaal. Het plasmamembraan staat dikker getekend dan de twee kernmembranen, zodat de receptoren erin passen; in werkelijkheid zijn alle drie even dik (≈ 4–5 nm).',
    en: 'GR is drawn as three blocks: a disordered N-terminal domain, the DNA-binding domain (two zinc fingers) and the ligand-binding domain. The real chaperone complex has more parts (e.g. Hsp70 during assembly); newer data suggest that Hsp90 sometimes stays bound during transport to the nucleus (FKBP51 is then replaced by FKBP52). The second GR of the dimer comes from another complex and enters through another nuclear pore. GR can also repress genes (e.g. by binding NF-κB and AP-1); this is left out. Not to scale. The plasma membrane is drawn thicker than the two nuclear membranes so that the receptors fit; in reality all three are equally thick (≈ 4–5 nm).' },
  parts: [
    { c: C.muted, t: { nl: 'buiten de cel', en: 'outside the cell' }, m: ['cytosol', 'celkern', 'nucleus'], d: { nl: 'Boven is het buiten de cel, in het midden het celvocht (cytosol), onderaan de kern met het DNA.', en: 'At the top is outside the cell, in the middle the cell fluid (cytosol), at the bottom the nucleus with the DNA.' },
      p: { nl: 'Extracellulaire ruimte, cytosol en nucleoplasma.', en: 'Extracellular space, cytosol and nucleoplasm.' } },
    { c: C.mem, t: { nl: 'plasmamembraan', en: 'plasma membrane' }, m: ['hydrofobe kern', 'hydrophobic core', 'passieve diffusie', 'passive diffusion'], d: { nl: 'De rand van de cel: twee lagen vet met een vettig midden. Cortisol glipt er zonder hulp doorheen.', en: 'The edge of the cell: two layers of fat with a greasy middle. Cortisol slips through without help.' },
      p: { nl: 'Lipidendubbellaag; lipofiele steroïden passeren de hydrofobe kern door passieve diffusie.', en: 'Lipid bilayer; lipophilic steroids cross the hydrophobic core by passive diffusion.' } },
    { c: CORTC, t: 'cortisol', m: ['lipofiel (vetoplosbaar)', 'lipophilic (fat-soluble)'], d: { nl: 'Een stresshormoon (roze), gemaakt uit cholesterol. Het lost op in vet en past dus in het celvlies.', en: 'A stress hormone (pink), made from cholesterol. It dissolves in fat and so fits into the cell membrane.' },
      p: { nl: 'Glucocorticoïd (steroïdhormoon) uit de bijnierschors, afgeleid van cholesterol.', en: 'Glucocorticoid (steroid hormone) from the adrenal cortex, derived from cholesterol.' } },
    { c: C.prot, t: { nl: 'receptor', en: 'receptor' }, m: ['(GR)'], d: { nl: 'De ontvanger van cortisol (paars). Hij zit binnen in de cel en is zelf een gen-schakelaar.', en: 'The receptor for cortisol (purple). It sits inside the cell and is itself a gene switch.' },
      p: { nl: 'Glucocorticoïdreceptor (GR, NR3C1; 777 aa): N-terminaal domein, DNA-bindend domein met twee zinkvingers en ligandbindend domein.', en: 'Glucocorticoid receptor (GR, NR3C1; 777 aa): N-terminal domain, DNA-binding domain with two zinc fingers and ligand-binding domain.' } },
    { c: C.prot, t: { nl: 'ligandbindend domein', en: 'ligand-binding domain' }, d: { nl: 'Het deel van de ontvanger waar cortisol in past. Als cortisol bindt, verandert de ontvanger van vorm.', en: 'The part of the receptor that cortisol fits into. When cortisol binds, the receptor changes shape.' },
      p: { nl: 'Ligandbindend domein (LBD); hormoonbinding veroorzaakt een conformatieverandering.', en: 'Ligand-binding domain (LBD); hormone binding causes a conformational change.' } },
    { c: HSPC, t: 'helpers', m: ['(Hsp90 · p23 · FKBP51)', 'helpers laten los', 'helpers let go'], d: { nl: 'Helper-eiwitten (groen, geel, oranje) die de lege ontvanger vasthouden. Ze laten los zodra cortisol bindt.', en: 'Helper proteins (green, yellow, orange) that hold the empty receptor. They let go as soon as cortisol binds.' },
      p: { nl: 'Chaperonecomplex Hsp90 · p23 · FKBP51 dat GR in een ligandbindende toestand houdt; dissocieert (deels) na hormoonbinding.', en: 'Chaperone complex Hsp90 · p23 · FKBP51 that keeps GR in a ligand-binding state; (partly) dissociates after hormone binding.' } },
    { c: NLSC, t: 'NLS', d: { nl: 'Het ‘adreslabel’ voor de kern (groen), dat pas zichtbaar wordt als cortisol gebonden is.', en: 'The ‘address label’ for the nucleus (green), which only becomes exposed once cortisol is bound.' },
      p: { nl: 'Kernlokalisatiesignaal, na ligandbinding blootgesteld en herkend door importine α.', en: 'Nuclear localisation signal, exposed after ligand binding and recognised by importin α.' } },
    { c: C.prot2, t: { nl: 'importine α/β', en: 'importin α/β' }, m: ['α', 'β'], d: { nl: 'Transporteiwitten die het adreslabel herkennen en de ontvanger door de kernporie brengen.', en: 'Transport proteins that recognise the address label and carry the receptor through the nuclear pore.' },
      p: { nl: 'Importine α bindt de NLS, importine β medieert de translocatie door het NPC.', en: 'Importin α binds the NLS, importin β mediates translocation through the NPC.' } },
    { c: C.prot, t: { nl: 'kernporie', en: 'nuclear pore' }, d: { nl: 'Een poortje in het dubbele vlies van de kern.', en: 'A gate in the double membrane of the nucleus.' },
      p: { nl: 'Kernporiecomplex in de kernenvelop.', en: 'Nuclear pore complex in the nuclear envelope.' } },
    { c: C.prot, t: { nl: 'twee receptoren samen', en: 'two receptors together' }, m: ['(GR-dimeer)', '(GR dimer)'], d: { nl: 'In de kern zitten twee ontvangers samen op het DNA. Elk leest één helft van de plek.', en: 'In the nucleus two receptors sit together on the DNA. Each reads one half of the spot.' },
      p: { nl: 'GR-homodimeer; elk DNA-bindend domein bindt één halve plaats van het GRE.', en: 'GR homodimer; each DNA-binding domain binds one half-site of the GRE.' } },
    { c: '#cfe0ff', t: { nl: 'vaste plek in het DNA', en: 'specific spot in the DNA' }, m: ['(GRE)', 'AGAACA', 'nnn', 'TGTTCT'], d: { nl: 'Het stukje DNA waar de ontvangers binden: twee spiegelende helften met drie willekeurige letters ertussen.', en: 'The piece of DNA where the receptors bind: two mirror-image halves with three arbitrary letters between them.' },
      p: { nl: 'Glucocorticoïd-responselement, consensus AGAACAnnnTGTTCT (palindroom met 3 nt spacer).', en: 'Glucocorticoid response element, consensus AGAACAnnnTGTTCT (palindrome with a 3 nt spacer).' } },
    { c: COAC, t: { nl: 'co-activatoren', en: 'co-activators' }, m: ['helpers'], d: { nl: 'Helpers in de kern (lichtpaars) die de ontvanger erbij haalt, zodat het gen afgelezen kan worden.', en: 'Helpers in the nucleus (light purple) that the receptor recruits, so the gene can be read.' },
      p: { nl: 'Co-activatoren (o.a. SRC/p160, CBP/p300) gebonden aan het actieve GR-dimeer.', en: 'Co-activators (e.g. SRC/p160, CBP/p300) bound to the active GR dimer.' } },
    { c: C.prot, t: 'Pol II', d: { nl: 'Het kopieerenzym dat het gen afleest en er een RNA-kopie van maakt.', en: 'The copying enzyme that reads the gene and makes an RNA copy of it.' },
      p: { nl: 'RNA-polymerase II, transcribeert het doelgen.', en: 'RNA polymerase II, transcribing the target gene.' } },
    { c: C.dna, t: { nl: 'doelgen', en: 'target gene' }, d: { nl: 'De blauwe dubbele draad is het DNA; het oplichtende stuk is het gen dat aangaat, bv. een gen dat de lever helpt glucose te maken.', en: 'The blue double thread is the DNA; the lit-up piece is the gene that switches on, e.g. a gene that helps the liver make glucose.' },
      p: { nl: 'GR-doelgen, bv. voor gluconeogenese in de lever.', en: 'GR target gene, e.g. for gluconeogenesis in the liver.' } },
    { c: C.rna, t: 'mRNA', d: { nl: 'De oranje draad: de kopie van het gen, met het bouwplan voor een eiwit.', en: 'The orange thread: the copy of the gene, with the building plan for a protein.' },
      p: { nl: 'Transcript van het doelgen.', en: 'Transcript of the target gene.' } },
    { c: '#ffd98a', t: { nl: '1 door het membraan', en: '1 through the membrane' }, m: ['2 bindt de receptor, helpers los', '2 binds the receptor, helpers off', '3 kernimport', '3 nuclear import', '4 gen gaat aan → mRNA', '4 gene switches on → mRNA'], d: { nl: 'Samenvatting in vier stappen. Hier is de ontvanger zelf de gen-schakelaar: er zijn geen tussenstappen nodig.', en: 'Summary in four steps. Here the receptor itself is the gene switch: no in-between steps are needed.' },
      p: { nl: 'Kernreceptorroute: diffusie, ligandbinding met chaperone-dissociatie, kernimport, binding aan het GRE en transactivatie.', en: 'Nuclear receptor pathway: diffusion, ligand binding with chaperone dissociation, nuclear import, GRE binding and transactivation.' } },
  ],
  steps: [
    ST(7000, cam(560, 280, 1000), 'Cortisol lost op in vet', 'Cortisol dissolves in fat',
      'Cortisol is een hormoon gemaakt uit cholesterol. Het lost op in vet, dus het past in het membraan.',
      'Cortisol is a hormone made from cholesterol. It dissolves in fat, so it fits into the membrane.'),
    ST(7000, cam(560, 290, 900), 'Dwars door het membraan', 'Straight through the membrane',
      'Cortisol is klein en glipt zo door het membraan. Het heeft geen receptor aan de buitenkant nodig.',
      'Cortisol is small and slips straight through the membrane. It needs no receptor on the outside.'),
    ST(8000, cam(720, 400, 950), 'De receptor wacht in de cel', 'The receptor waits in the cell',
      'Zonder cortisol zit zijn receptor in het celvocht (cytosol), vastgehouden door helper-eiwitten.',
      'Without cortisol, its receptor sits in the cell fluid (cytosol), held by helper proteins.'),
    ST(8000, cam(760, 410, 950), 'Cortisol bindt de receptor', 'Cortisol binds the receptor',
      'De receptor verandert van vorm en laat de helpers los. Nu toont hij een ‘adreslabel’ voor de kern.',
      'The receptor changes shape and lets go of the helpers. Now it shows an ‘address label’ for the nucleus.'),
    ST(8000, cam(820, 560, 950), 'Naar de kern', 'Into the nucleus',
      'Transporteiwitten herkennen het label en brengen de receptor door een kernporie, een opening in de kernwand.',
      'Transport proteins recognise the label and carry the receptor through a nuclear pore, an opening in the nuclear envelope.'),
    ST(8500, cam(1000, 720, 950), 'Twee receptoren binden het DNA', 'Two receptors bind the DNA',
      'In de kern binden twee receptoren samen op een vaste plek in het DNA. Elk leest één helft ervan.',
      'In the nucleus, two receptors bind together at a specific spot in the DNA. Each reads one half of it.'),
    ST(8500, cam(1100, 700, 1000), 'Het gen gaat aan', 'The gene switches on',
      'De receptor haalt helpers erbij en het gen wordt afgelezen. Bv. een gen dat de lever helpt glucose te maken.',
      'The receptor recruits helpers and the gene is read. E.g. a gene that helps the liver make glucose.'),
    ST(8000, FULL, 'De kortste weg naar een gen', 'The shortest route to a gene',
      'Hier is de receptor zelf de gen-schakelaar. Er zijn geen tussenstappen met andere boodschappers nodig.',
      'Here the receptor itself is the gene switch. No in-between steps with other messengers are needed.'),
  ],

  svg() {
    return svgOpen() + `
      <rect x="-600" y="-600" width="2800" height="${MY + 610}" fill="#0b1226"/>
      <rect x="-600" y="${MY + MH - 4}" width="2800" height="${NY - MY - MH + 8}" fill="url(#gCyto)"/>
      <rect x="-600" y="${NY + 14}" width="2800" height="900" fill="url(#gNuc)"/>
      ${bilayer(-600, 2200, MY, { h: MH })}
      ${nucEnv(-600, 2200, NY, [300, PORE, 1420])}
      <g id="st-gene"></g>
      ${hot('dnahelix', C.dna, dna(-600, 2200, DY))}
      ${T(122, 60, T2('buiten de cel', 'outside the cell'), { size: 24, col: C.muted, anchor: 'start', w: 500 })}
      ${T(122, 340, 'cytosol', { size: 24, col: C.muted, anchor: 'start', w: 500 })}
      ${T(40, 690, T2('celkern', 'nucleus'), { size: 24, col: '#9cc0ff', anchor: 'start', w: 500 })}
      <g id="st-trail"></g>
      <g data-node="chaperones" data-color="${HSPC}" data-label="${T2('Hsp90 · chaperones', 'Hsp90 · chaperones')}" id="st-chapG">
        <g id="st-chap"></g><circle id="st-chapA" data-anchor="chaperones" data-pos="below" r="1.5" fill="none"/></g>
      <g id="st-gr"></g>
      ${hot('kernimport', C.prot, '<g id="st-imp"></g>')}
      <g id="st-cort"></g>
      <g id="st-nuc"></g>${hot('rnapol', C.prot, '<g id="st-pol"></g>')}<g id="st-nuc2"></g>
      <g id="st-lab"></g>
      <g id="st-hotK" opacity="0" data-node="kernimport" data-color="${C.prot}" data-label="${T2('Kernporie & import', 'Nuclear pore & import')}">
        <rect x="${PORE - 70}" y="${NY - 50}" width="140" height="100" fill="transparent"/>${anchor('kernimport', PORE + 140, NY - 40)}</g>
      <g id="st-hotG" opacity="0" data-node="genregulatie" data-color="${COAC}" data-label="${T2('Genregulatie', 'Gene regulation')}">
        <rect x="900" y="620" width="220" height="100" fill="transparent"/>${anchor('genregulatie', 1250, 905, true)}</g>
    </svg>`;
  },

  init(svg, api) {
    const $ = id => svg.getElementById(id);
    const easy = v => api?.easy?.(v) ?? v;
    /* kleine naam onder een label enkel als het niveau dat label niet al zelf vervangt door de vakterm (anders staat het er dubbel) */
    const sub2 = (main, small, x, y, o) => easy(main) !== main ? '' : T(x, y, small, o);
    /* NLS: een lusje in het scharnier tussen DNA-bindend en ligandbindend domein (zelfde transform als gr()), zodat het blokje aan de receptor vastzit */
    const nlsStalk = (x, y, { sc = 1, rot = 0, op = 1 } = {}) => op <= .01 ? '' :
      `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(sc)} ${f1(sc)}) rotate(${f1(rot)})" opacity="${f1(op)}"><path d="M-3,-2 L-3,-18" stroke="${NLSC}" stroke-width="5" stroke-linecap="round"/></g>`;
    return {
      update(t, s) {
        const g = s.step + s.p, tt = t / 1000;
        const wob = (k, a = 4) => Math.sin(tt * .9 + k) * a;

        /* ---------- cortisol ---------- */
        const c = track(g, [[0, 330, 70, 1.3], [.85, 440, 120, 1.3], [1.1, 440, 120, 1.3], [1.45, 450, 232, 1.3], [1.9, 480, 340, 1.3], [2.1, 480, 340, 1.3], [2.9, 560, 390, 1.2], [3.05, 560, 390, 1.2], [3.35, GX + 45, GY + 3, .9]]);
        const free = 1 - K(g, 3.33, 3.36);
        $('st-cort').innerHTML = cort(c[0], c[1] + (g < 1.1 || (g > 1.9 && g < 3.05) ? wob(1) : 0), c[2], free, 0);

        /* ---------- chaperones ---------- */
        const rel = K(g, 3.55, 3.95), gone = 1 - K(g, 4.0, 4.3);
        const hs = track(g, [[3.55, GX + 45, GY - 2, 1], [3.95, 920, 385, .45]]);
        const p23 = track(g, [[3.55, GX + 45, GY - 102], [3.95, 860, 300]]);
        const fk = track(g, [[3.55, GX + 120, GY - 58], [3.95, 1010, 420]]);
        const cop = (1 - .55 * rel) * gone;
        let H = hsp90(hs[0], hs[1], cop, .15 * rel, 1.25);
        H += cop > .01 ? `<g opacity="${f1(cop)}">${eiwit(p23[0], p23[1], 16, 14, P23C, { seed: 61 })}${eiwit(fk[0], fk[1], 27, 22, FKBPC, { seed: 62 })}</g>` : '';
        $('st-chap').innerHTML = H;
        $('st-chapG').setAttribute('opacity', g < 4.2 ? '1' : '0');
        $('st-chapA').setAttribute('cx', f1(GX + 255)); $('st-chapA').setAttribute('cy', f1(GY + 62));   // onder het label 'helpers', niet op de kernenvelop
        $('st-chapA').setAttribute('opacity', g > 1.9 && g < 3.6 ? '1' : '0');

        /* ---------- GR ---------- */
        const lig = K(g, 3.35, 3.6), nls = K(g, 3.6, 3.9);
        const pos = track(g, [[4.3, GX, GY], [4.55, PORE, 470], [4.85, PORE, 680], [5.05, PORE, 680], [5.35, H1 - 30, 700]]);
        const rot = track(g, [[4.3, 0], [4.5, -90], [4.9, -90], [5.25, 0]])[0], th = rot * Math.PI / 180;
        const bind = K(g, 5.3, 5.5);
        /* tijdens de porie-passage compacter getekend, zodat GR door de opening past en niet over de membranen steekt */
        const sq = 1 - .45 * K(g, 4.4, 4.55) * (1 - K(g, 4.85, 5.05));
        let R = nlsStalk(pos[0], pos[1], { sc: SC * sq, rot, op: nls * (1 - bind) * (1 - bind) }) + gr(pos[0], pos[1], { lig, nls: nls * (1 - bind), sc: SC * sq, op: 1 - bind, rot });
        /* tweede GR (uit een ander complex) komt ook met importine door een kernporie (x 1420) binnen */
        const p2 = track(g, [[4.5, 1420, 450], [4.65, 1420, 470], [5.05, 1420, 690], [5.4, H2 + 40, 700]]);
        const sq2 = 1 - .45 * (1 - K(g, 5.05, 5.25));
        const rot2 = track(g, [[4.5, -90], [5.05, -90], [5.3, 0]])[0], th2 = rot2 * Math.PI / 180;
        const in2 = K(g, 4.45, 4.6);
        R += nlsStalk(p2[0], p2[1], { sc: SC * sq2, rot: rot2, op: in2 * (1 - K(g, 5.3, 5.45)) * (1 - K(g, 5.35, 5.55)) }) + gr(p2[0], p2[1], { lig: 1, nls: 1 - K(g, 5.3, 5.45), sc: SC * sq2, op: in2 * (1 - K(g, 5.35, 5.55)), rot: rot2 });
        R += grBound(H1, -1, bind) + grBound(H2, 1, K(g, 5.4, 5.6));
        $('st-gr').innerHTML = R;

        /* ---------- importine ---------- */
        const imp = K(g, 4.05, 4.3) * (1 - K(g, 4.85, 5.0));
        const io = track(g, [[4.85, 0, 0], [5.0, 60, -40]]);
        const ox = -4.5, oy = -58;
        const imp2 = K(g, 4.45, 4.6) * (1 - K(g, 4.95, 5.05));            // importine laat los en gaat weg vóór het DNA
        const io2 = track(g, [[4.92, 0, 0], [5.05, 50, -70]]);
        $('st-imp').innerHTML = importin(pos[0] + sq * (ox * Math.cos(th) - oy * Math.sin(th)) + io[0], pos[1] + sq * (ox * Math.sin(th) + oy * Math.cos(th)) + io[1], imp, rot, sq) +
          importin(p2[0] + sq2 * (ox * Math.cos(th2) - oy * Math.sin(th2)) + io2[0], p2[1] + sq2 * (ox * Math.sin(th2) + oy * Math.cos(th2)) + io2[1], imp2, rot2, sq2);

        /* ---------- kern: GRE, co-activatoren, Pol II ---------- */
        let N = '';
        /* GRE-consensus AGAACAnnnTGTTCT: twee omgekeerde halve plaatsen (palindroom) met 3 nt ertussen (Lodish, Molecular Cell Biology; Meijsing et al., Science 2009) */
        const gk = K(g, 5.05, 5.4);
        N += `<g opacity="${f1(.35 + .65 * gk)}"><text x="${H1}" y="${DY + 50}" font-size="18" text-anchor="middle" fill="#9fb4d8" font-family="JetBrains Mono" font-weight="700">AGAACA</text>` +
          `<text x="1000" y="${DY + 50}" font-size="17" text-anchor="middle" fill="${C.muted}" font-family="JetBrains Mono" font-weight="700">nnn</text>` +
          `<text x="${H2}" y="${DY + 50}" font-size="18" text-anchor="middle" fill="#9fb4d8" font-family="JetBrains Mono" font-weight="700">TGTTCT</text></g>`;
        const co = track(g, [[6.05, 1150, 660, 0], [6.4, 1000, 612, 1]]);   // kerneiwitten: verschijnen in de kern
        /* co-activatoren: één complex op de twee ligandbindende domeinen, met een tweede eiwit dat van de rechter receptor tot tegen Pol II reikt */
        if (co[2] > .01) N += `<g opacity="${f1(co[2])}">${eiwit(co[0], co[1], 108, 32, COAC, { seed: 63, bumps: .08 })}` +
          eiwit(lerp(1150, 1140, co[2]), lerp(660, 738, co[2]), 36, 27, COAC, { seed: 64, bumps: .08 }) +
          `<text x="${f1(co[0])}" y="${f1(co[1] + 8)}" font-size="22" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="700">${T2('co-activatoren', 'co-activators')}</text></g>`;
        const pol = K(g, 6.3, 6.5);
        $('st-nuc').innerHTML = N;
        N = '';                                                 // Pol II apart (klikbaar naar RNA-polymerase II), mRNA erna
        $('st-pol').innerHTML = polII(1200, DY, 58, 26, { op: pol, gul: 12, hoog: 2.4, vul: .4, achter: .5, uit: 1.2, seed: 50, label: 'Pol II', fs: 21, labelY: 64 });   // naam onder het enzym: niet over de rand en de RNA-draad   // app-vorm (bio.js): DNA door de geul
        N += mrna(1182, DY - 59, K(g, 6.5, 6.95), 190);   // RNA verlaat Pol II bovenaan aan de achterkant (stroomopwaarts)
        $('st-nuc2').innerHTML = N;
        const hl = K(g, 6.4, 6.7);
        $('st-gene').innerHTML = hl > .01 ? `<rect x="1150" y="${DY - 26}" width="330" height="52" rx="12" fill="#fff" opacity="${f1(.1 * hl)}"/>` : '';

        /* ---------- samenvatting: spoor ---------- */
        const tr = K(g, 7.05, 7.7);
        $('st-trail').innerHTML = tr > .01 ? `<path d="M330,70 C440,110 450,200 460,260 S560,390 ${GX + 45},${GY} S${PORE},470 ${PORE},${NY} S${H1},${DY - 150} 1000,${DY - 60}" stroke="${CORTC}" stroke-width="4" fill="none" stroke-dasharray="10 9" pathLength="1000" stroke-dashoffset="0" opacity=".85" style="clip-path:inset(0 ${f1(100 - tr * 100)}% 0 0)"/>` : '';

        /* ---------- labels ---------- */
        const on = (a, b, c2, d) => K(g, a, b) * (1 - K(g, c2, d));
        let L = '';
        let k = on(.2, .6, 1.05, 1.25);
        if (k > .01) L += T(510, 105, 'cortisol', { size: 26, col: CORTC, op: k, anchor: 'start' }) +
          T(510, 138, T2('lipofiel (vetoplosbaar)', 'lipophilic (fat-soluble)'), { size: 22, col: C.muted, op: k, anchor: 'start', w: 500 }) +
          T(820, MY - 16, T2('plasmamembraan', 'plasma membrane'), { size: 24, col: C.mem, op: k });
        k = on(1.2, 1.5, 2.02, 2.2);
        if (k > .01) L += T(620, 150, T2('passieve diffusie', 'passive diffusion'), { size: 22, col: C.text, op: k }) +
          `<line x1="760" y1="${MY + MH / 2}" x2="760" y2="${MY + MH + 10}" stroke="#f1d7a8" stroke-width="2" opacity="${f1(k)}"/>` +   // label onder het membraan, met een streepje naar de kern
          T(700, MY + MH + 32, T2('hydrofobe kern', 'hydrophobic core'), { size: 20, col: '#f1d7a8', op: k, anchor: 'start' });
        k = on(2.2, 2.5, 3.02, 3.2);
        if (k > .01) L += T(GX - 75, GY + 66, T2('receptor', 'receptor'), { size: 26, col: C.prot, op: k }) +
          T(GX - 75, GY + 90, '(GR)', { size: 18, col: C.muted, op: k }) +
          /* één naam voor de hele groep helpers; de eiwitnamen klein eronder */
          T(GX + 175, GY + 8, T2('helpers', 'helpers'), { size: 28, col: HSPC, op: k, anchor: 'start' }) +
          T(GX + 175, GY + 34, '(Hsp90 · p23 · FKBP51)', { size: 18, col: C.muted, op: k, anchor: 'start', w: 400 });
        k = on(3.4, 3.7, 4.02, 4.2);
        if (k > .01) L += T(GX + 45, GY + 70, T2('ligandbindend domein', 'ligand-binding domain'), { size: 22, col: C.prot, op: k }) +
          T(GX - 20, GY - 60, 'NLS', { size: 22, col: NLSC, op: k * nls }) +
          T(930, 280, T2('helpers laten los', 'helpers let go'), { size: 22, col: HSPC, op: k * rel, anchor: 'start' });
        k = on(4.2, 4.45, 4.85, 5.0);
        if (k > .01) L += T(PORE + 110, 470, T2('importine α/β', 'importin α/β'), { size: 22, col: '#b9a6ff', op: k, anchor: 'start' }) +
          T(PORE + 90, NY + 55, T2('kernporie', 'nuclear pore'), { size: 22, col: C.prot, op: k, anchor: 'start' });
        k = on(5.6, 5.75, 6.02, 6.2);   // pas tonen als beide receptoren op het DNA zitten (niet over een bewegende receptor)
        if (k > .01) L += T(1165, 680, T2('twee receptoren samen', 'two receptors together'), { size: 24, col: C.prot, op: k, anchor: 'start' }) +
          sub2(T2('twee receptoren samen', 'two receptors together'), T2('(GR-dimeer)', '(GR dimer)'), 1165, 704, { size: 17, col: C.muted, op: k, anchor: 'start' }) +
          T(1000, DY + 92, T2('vaste plek in het DNA', 'specific spot in the DNA'), { size: 24, col: '#cfe0ff', op: k }) +
          sub2(T2('vaste plek in het DNA', 'specific spot in the DNA'), '(GRE)', 1000, DY + 116, { size: 17, col: C.muted, op: k });
        k = on(6.2, 6.5, 7.02, 7.2);
        if (k > .01) L += T(1330, DY + 58, T2('doelgen', 'target gene'), { size: 22, col: C.text, op: k * K(g, 6.4, 6.6) }) +
          T(1420, 690, 'mRNA', { size: 22, col: C.rna, op: k * K(g, 6.7, 6.95) });
        k = K(g, 7.1, 7.4);
        if (k > .01) {
          const pts = [[7.1, 560, 290, T2('1 door het membraan', '1 through the membrane')], [7.25, 700, 470, T2('2 bindt de receptor, helpers los', '2 binds the receptor, helpers off'), 'end'],
            [7.4, PORE - 70, NY + 62, T2('3 kernimport', '3 nuclear import'), 'end'], [7.55, 1250, 872, T2('4 gen gaat aan → mRNA', '4 gene switches on → mRNA')]];
          for (const [g0, x, y, s0, an] of pts) L += T(x, y, s0, { size: 26, col: '#ffd98a', op: K(g, g0, g0 + .2), anchor: an ?? 'start' });
        }
        $('st-lab').innerHTML = L;
        $('st-hotK').setAttribute('opacity', f1(K(g, 4.05, 4.3)));
        $('st-hotG').setAttribute('opacity', f1(K(g, 6.05, 6.3)));
      },
    };
  },
};
